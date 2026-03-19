const elements = {
  addonType: document.querySelector("#addonType"),
  clientStage: document.querySelector("#clientStage"),
  baseRate: document.querySelector("#baseRate"),
  addonHours: document.querySelector("#addonHours"),
  urgency: document.querySelector("#urgency"),
  friction: document.querySelector("#friction"),
  frictionValue: document.querySelector("#frictionValue"),
  buyerPosture: document.querySelector("#buyerPosture"),
  billingStyle: document.querySelector("#billingStyle"),
  upgradeRequest: document.querySelector("#upgradeRequest"),
  baselineScope: document.querySelector("#baselineScope"),
  layers: [...document.querySelectorAll('.stack input[type="checkbox"]')],
  lightPrice: document.querySelector("#lightPrice"),
  corePrice: document.querySelector("#corePrice"),
  expandedPrice: document.querySelector("#expandedPrice"),
  lightMeta: document.querySelector("#lightMeta"),
  coreMeta: document.querySelector("#coreMeta"),
  expandedMeta: document.querySelector("#expandedMeta"),
  upsellNote: document.querySelector("#upsellNote"),
  paymentNote: document.querySelector("#paymentNote"),
  clauseNote: document.querySelector("#clauseNote"),
  marginNote: document.querySelector("#marginNote"),
  clientSummary: document.querySelector("#clientSummary"),
  copySummary: document.querySelector("#copySummary"),
  walletAddress: document.querySelector("#walletAddress"),
  copyWallet: document.querySelector("#copyWallet")
};

const stageFactor = {
  active: 0.98,
  review: 1.08,
  postlaunch: 1.18
};

const urgencyFactor = {
  normal: 1,
  tight: 1.15,
  rush: 1.32
};

const frictionFactor = {
  1: 0.92,
  2: 0.97,
  3: 1,
  4: 1.08,
  5: 1.16
};

const buyerFactor = {
  budget: 0.93,
  balanced: 1,
  premium: 1.12
};

const addonMeta = {
  "extra page": "add-on work that deserves a clearly paid expansion lane",
  "feature add-on": "feature work that should not blur into the base scope",
  "reporting layer": "reporting work that should be priced as a distinct value layer",
  "optimization pass": "optimization work that widens value when priced cleanly",
  "support extension": "extra support that should not stay informal",
  "training session": "training work that benefits from a clearer upgrade lane"
};

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(Math.round(value));
}

function titleCase(text) {
  return text
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function buildUpsellNote(clientStage, addonType) {
  if (clientStage === "postlaunch") {
    return "Post-launch upgrades should start as paid expansion work, not as implied support. Keep the middle lane as the cleanest approved path.";
  }

  if (clientStage === "review") {
    return "Review-stage upgrades often look smaller than they are. Use the middle lane as the default paid path before any extra work resumes.";
  }

  return `Use Core as the default paid lane for ${addonMeta[addonType]}, keep Light visibly narrow, and reserve Expanded for speed or broader access.`;
}

function buildPaymentNote(billingStyle, core) {
  if (billingStyle === "upfront") {
    return `Suggested rule: collect 100% upfront ${formatMoney(core)} before any upgrade work begins.`;
  }

  if (billingStyle === "milestone") {
    return `Suggested rule: collect 50% upfront ${formatMoney(core * 0.5)}, 30% midpoint ${formatMoney(core * 0.3)}, and 20% on completion ${formatMoney(core * 0.2)}.`;
  }

  return `Suggested rule: collect 60% upfront ${formatMoney(core * 0.6)} and 40% on delivery ${formatMoney(core * 0.4)}.`;
}

function buildClauseNote(clientStage) {
  if (clientStage === "review") {
    return "Any approved upgrade resets the affected review lane and is billed as an addition to the signed baseline, not as part of the original price.";
  }

  if (clientStage === "postlaunch") {
    return "Post-launch additions reopen delivery and are treated as separate paid work with their own schedule.";
  }

  return "Anything beyond the signed baseline is treated as a separate paid upgrade with its own approval and delivery window.";
}

function buildMarginNote(urgency, friction, buyerPosture) {
  if (urgency === "rush") {
    return "Rush timing is the main margin risk. Let Expanded carry the price of speed instead of absorbing it into the middle lane.";
  }

  if (Number(friction) >= 4) {
    return "High upsell friction can create slow approvals and hidden rework. Without a hard lane, margin will leak through extra cycles.";
  }

  if (buyerPosture === "budget") {
    return "Budget pressure can force price comparisons. Keep Light clearly smaller so Core retains its value.";
  }

  return "Main margin risk is informal expansion. Extra work should not enter the queue until price and scope are approved.";
}

function calculateUpsell() {
  const addonType = elements.addonType.value;
  const clientStage = elements.clientStage.value;
  const baseRate = Number(elements.baseRate.value) || 0;
  const addonHours = Number(elements.addonHours.value) || 0;
  const urgency = elements.urgency.value;
  const friction = elements.friction.value;
  const buyerPosture = elements.buyerPosture.value;
  const billingStyle = elements.billingStyle.value;
  const upgradeRequest = elements.upgradeRequest.value.trim();
  const baselineScope = elements.baselineScope.value.trim();
  const layers = elements.layers.filter((item) => item.checked).map((item) => item.value);

  const shapedBase =
    baseRate *
    addonHours *
    stageFactor[clientStage] *
    urgencyFactor[urgency] *
    frictionFactor[friction] *
    buyerFactor[buyerPosture];
  const layerValue = layers.length * Math.max(baseRate, 165);
  const core = shapedBase + layerValue;
  const light = core * 0.72;
  const expanded = core * 1.34 + baseRate * 3;

  elements.frictionValue.textContent = `${friction} / 5`;
  elements.lightPrice.textContent = formatMoney(light);
  elements.corePrice.textContent = formatMoney(core);
  elements.expandedPrice.textContent = formatMoney(expanded);

  elements.lightMeta.textContent = "Smallest paid lane with tighter limits and fewer protections.";
  elements.coreMeta.textContent = `Best paid path for ${addonMeta[addonType]}.`;
  elements.expandedMeta.textContent = "Adds speed, wider support, and broader protection.";

  elements.upsellNote.textContent = buildUpsellNote(clientStage, addonType);
  elements.paymentNote.textContent = buildPaymentNote(billingStyle, core);
  elements.clauseNote.textContent = buildClauseNote(clientStage);
  elements.marginNote.textContent = buildMarginNote(urgency, friction, buyerPosture);

  elements.clientSummary.value = [
    `Recommended upgrade structure for ${addonType}:`,
    ``,
    `Requested add-on: ${upgradeRequest || "Clarify the requested upgrade before sending the summary."}`,
    `Signed baseline: ${baselineScope || "Restate the signed baseline before approving any add-on."}`,
    ``,
    `Paid lanes:`,
    `Light ${formatMoney(light)} for the narrowest approved upgrade lane.`,
    `Core ${formatMoney(core)} as the recommended paid path.`,
    `Expanded ${formatMoney(expanded)} for rushed or broader add-ons.`,
    ``,
    `Upsell note: ${buildUpsellNote(clientStage, addonType)}`,
    `Payment rule: ${buildPaymentNote(billingStyle, core)}`,
    `Clause: ${buildClauseNote(clientStage)}`,
    `Margin note: ${buildMarginNote(urgency, friction, buyerPosture)}`,
    `Chargeable layers: ${layers.length ? layers.map(titleCase).join(", ") : "None selected yet"}.`,
    `Commercial framing: keep Core as the default paid lane, make Light clearly smaller, and let Expanded carry the price of speed and broader access.`
  ].join("\n");
}

async function copyText(text, button) {
  const original = button.textContent;

  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch (error) {
    button.textContent = "Copy failed";
  }

  window.setTimeout(() => {
    button.textContent = original;
  }, 1200);
}

[
  elements.addonType,
  elements.clientStage,
  elements.baseRate,
  elements.addonHours,
  elements.urgency,
  elements.friction,
  elements.buyerPosture,
  elements.billingStyle,
  elements.upgradeRequest,
  elements.baselineScope,
  ...elements.layers
].forEach((element) => {
  element.addEventListener("input", calculateUpsell);
  element.addEventListener("change", calculateUpsell);
});

elements.copySummary.addEventListener("click", () => {
  copyText(elements.clientSummary.value, elements.copySummary);
});

elements.copyWallet.addEventListener("click", () => {
  copyText(elements.walletAddress.textContent.trim(), elements.copyWallet);
});

calculateUpsell();
