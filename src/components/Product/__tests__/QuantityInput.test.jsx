import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import QuantityInput from '../QuantityInput';

function Harness({ initial = 1, max, onCommitSpy }) {
  const [qty, setQty] = useState(initial);
  return (
    <>
      <QuantityInput
        value={qty}
        max={max}
        onCommit={(n) => {
          onCommitSpy?.(n);
          setQty(n);
        }}
        ariaLabel="Quantity"
        testId="qty"
      />
      <span data-testid="committed">{qty}</span>
    </>
  );
}

const type = (value) => fireEvent.change(screen.getByTestId('qty'), { target: { value } });

describe('QuantityInput', () => {
  it('opens the numeric keypad', () => {
    render(<Harness />);
    expect(screen.getByTestId('qty')).toHaveAttribute('inputmode', 'numeric');
  });

  it('commits a typed quantity straight away (no blur needed)', () => {
    const spy = vi.fn();
    render(<Harness max={500} onCommitSpy={spy} />);
    fireEvent.focus(screen.getByTestId('qty'));
    type('60');
    expect(spy).toHaveBeenLastCalledWith(60);
    expect(screen.getByTestId('committed')).toHaveTextContent('60');
    expect(screen.getByTestId('qty')).toHaveValue('60');
  });

  it('drops to the stock limit when more than stock is typed', () => {
    render(<Harness max={30} />);
    fireEvent.focus(screen.getByTestId('qty'));
    type('60');
    expect(screen.getByTestId('committed')).toHaveTextContent('30');
    expect(screen.getByTestId('qty')).toHaveValue('30');
  });

  it('turns 0 into 1', () => {
    render(<Harness initial={5} />);
    fireEvent.focus(screen.getByTestId('qty'));
    type('0');
    expect(screen.getByTestId('committed')).toHaveTextContent('1');
  });

  it('goes back to 1 when emptied and left', () => {
    render(<Harness initial={5} />);
    const input = screen.getByTestId('qty');
    fireEvent.focus(input);
    type('');
    expect(input).toHaveValue('');
    fireEvent.blur(input);
    expect(screen.getByTestId('committed')).toHaveTextContent('1');
    expect(input).toHaveValue('1');
  });

  it('ignores letters and symbols', () => {
    render(<Harness max={500} />);
    fireEvent.focus(screen.getByTestId('qty'));
    type('1a2-');
    expect(screen.getByTestId('committed')).toHaveTextContent('12');
  });

  it('follows outside changes (e.g. the + button) when not being edited', () => {
    const { rerender } = render(<QuantityInput value={3} onCommit={() => {}} testId="qty" />);
    rerender(<QuantityInput value={4} onCommit={() => {}} testId="qty" />);
    expect(screen.getByTestId('qty')).toHaveValue('4');
  });

  it('never goes above the backend limit of 10000', () => {
    render(<Harness />);
    fireEvent.focus(screen.getByTestId('qty'));
    type('99999');
    expect(screen.getByTestId('committed')).toHaveTextContent('10000');
  });
});
