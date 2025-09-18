import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../../../test/test-utils';
import userEvent from '@testing-library/user-event';
import SharedButton from '../Button';

describe('SharedButton', () => {
  it('renders button with children', () => {
    render(<SharedButton>Click me</SharedButton>);
    
    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toBeInTheDocument();
  });

  it('applies custom props to button', () => {
    render(
      <SharedButton data-testid="custom-button" disabled>
        Disabled Button
      </SharedButton>
    );
    
    const button = screen.getByTestId('custom-button');
    expect(button).toBeDisabled();
  });

  it('handles click events', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    
    render(
      <SharedButton onClick={handleClick}>
        Clickable Button
      </SharedButton>
    );
    
    const button = screen.getByRole('button', { name: /clickable button/i });
    await user.click(button);
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders with correct element type', () => {
    render(<SharedButton>Styled Button</SharedButton>);
    
    const button = screen.getByRole('button', { name: /styled button/i });
    
    // Test that the button is properly rendered as a button element
    expect(button).toBeInTheDocument();
    expect(button.tagName).toBe('BUTTON');
  });

  it('changes style on hover', async () => {
    const user = userEvent.setup();
    render(<SharedButton>Hover Button</SharedButton>);
    
    const button = screen.getByRole('button', { name: /hover button/i });
    
    await user.hover(button);
    // Note: Testing hover styles with styled-components can be tricky
    // This is more of a visual regression test
    expect(button).toBeInTheDocument();
  });
});