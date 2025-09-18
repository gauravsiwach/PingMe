import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../../../test/test-utils';
import userEvent from '@testing-library/user-event';
import SharedInput from '../Input';

describe('SharedInput', () => {
  it('renders input with default props', () => {
    render(<SharedInput />);
    
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
    expect(input.tagName).toBe('INPUT');
  });

  it('applies custom props correctly', () => {
    render(
      <SharedInput 
        placeholder="Enter your name"
        type="email"
        data-testid="email-input"
        disabled
      />
    );
    
    const input = screen.getByTestId('email-input');
    expect(input).toHaveAttribute('placeholder', 'Enter your name');
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toBeDisabled();
  });

  it('handles value prop correctly', () => {
    render(<SharedInput value="test value" readOnly />);
    
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('test value');
  });

  it('handles onChange events', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(<SharedInput onChange={handleChange} />);
    
    const input = screen.getByRole('textbox');
    await user.type(input, 'hello');
    
    expect(handleChange).toHaveBeenCalled();
    expect(handleChange).toHaveBeenCalledTimes(5); // one for each character
  });

  it('handles focus and blur events', async () => {
    const user = userEvent.setup();
    const handleFocus = vi.fn();
    const handleBlur = vi.fn();
    
    render(<SharedInput onFocus={handleFocus} onBlur={handleBlur} />);
    
    const input = screen.getByRole('textbox');
    
    await user.click(input);
    expect(handleFocus).toHaveBeenCalledTimes(1);
    
    await user.tab();
    expect(handleBlur).toHaveBeenCalledTimes(1);
  });

  it('supports different input types', () => {
    const { rerender } = render(<SharedInput type="password" data-testid="password-input" />);
    
    let input = screen.getByTestId('password-input');
    expect(input).toHaveAttribute('type', 'password');
    
    rerender(<SharedInput type="number" data-testid="number-input" />);
    input = screen.getByTestId('number-input');
    expect(input).toHaveAttribute('type', 'number');
  });

  it('handles keyboard events', async () => {
    const user = userEvent.setup();
    const handleKeyDown = vi.fn();
    
    render(<SharedInput onKeyDown={handleKeyDown} />);
    
    const input = screen.getByRole('textbox');
    await user.type(input, '{enter}');
    
    expect(handleKeyDown).toHaveBeenCalled();
  });
});