// src/components/Product/QuantityInput.jsx
//
// The number between a "−" and "+" stepper, made typeable so a bulk
// buyer can enter e.g. 60 directly instead of tapping "+" 60 times.
//
// - Opens the phone's number keypad (inputMode="numeric").
// - Commits on every keystroke (not only on blur): iOS Safari doesn't
//   always blur the field when a button is tapped, so "type 60 → tap Add
//   to Cart" must already have 60 committed by then.
// - Clamps to [1, max]: more than stock drops to the stock limit, 0 goes
//   back to 1. An emptied field goes back to 1 when the user leaves it.
import React, { useState } from 'react';

// Same ceiling the backend enforces (cart.validation MAX_CART_QUANTITY).
const MAX_ORDER_QUANTITY = 10000;

export default function QuantityInput({ value, max, onCommit, ariaLabel, className = '', testId }) {
  const [draft, setDraft] = useState(null); // null = not editing, show `value`

  const ceiling =
    typeof max === 'number' && Number.isFinite(max) && max > 0
      ? Math.min(max, MAX_ORDER_QUANTITY)
      : MAX_ORDER_QUANTITY;

  const commit = (next) => {
    if (next !== value) onCommit(next);
  };

  const handleChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 5);
    if (digits === '') {
      setDraft('');
      return;
    }
    const next = Math.min(Math.max(1, parseInt(digits, 10)), ceiling);
    setDraft(String(next));
    commit(next);
  };

  const handleBlur = () => {
    if (draft === '') commit(1);
    setDraft(null);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      autoComplete="off"
      value={draft ?? String(value)}
      onFocus={(e) => {
        setDraft(String(value));
        e.target.select();
      }}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
      }}
      aria-label={ariaLabel}
      data-testid={testId}
      className={`aa-mono bg-transparent text-center outline-none focus:bg-advika-orange/10 ${className}`}
    />
  );
}
