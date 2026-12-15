"use strict";

const billingToggle = document.querySelector("#billing-toggle");
const monthlyLabel = document.querySelector("#monthly-label");
const yearlyLabel = document.querySelector("#yearly-label");
const prices = [...document.querySelectorAll(".price[data-monthly][data-yearly]")];
const billingNotes = [...document.querySelectorAll(".billing-note[data-monthly-note][data-yearly-note]")];

function setBillingPeriod(isYearly) {
  billingToggle.setAttribute("aria-checked", String(isYearly));
  monthlyLabel.classList.toggle("is-selected", !isYearly);
  yearlyLabel.classList.toggle("is-selected", isYearly);

  prices.forEach((price) => {
    price.classList.add("is-changing");
    price.textContent = isYearly ? price.dataset.yearly : price.dataset.monthly;
  });

  billingNotes.forEach((note) => {
    note.textContent = isYearly ? note.dataset.yearlyNote : note.dataset.monthlyNote;
  });

  window.requestAnimationFrame(() => {
    prices.forEach((price) => price.classList.remove("is-changing"));
  });
}

billingToggle.addEventListener("click", () => {
  const isYearly = billingToggle.getAttribute("aria-checked") !== "true";
  setBillingPeriod(isYearly);
});
