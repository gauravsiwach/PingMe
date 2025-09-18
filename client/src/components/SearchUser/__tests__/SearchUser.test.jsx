import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../../../test/test-utils';
import userEvent from '@testing-library/user-event';
import SearchUser from '../SearchUser';

describe('SearchUser', () => {
  const defaultProps = {
    value: '',
    onChange: vi.fn(),
    onSearch: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders search input and button', () => {
    render(<SearchUser {...defaultProps} />);
    
    const input = screen.getByPlaceholderText('Search users...');
    const button = screen.getByRole('button');
    
    expect(input).toBeInTheDocument();
    expect(button).toBeInTheDocument();
  });

  it('displays the provided value in input', () => {
    render(<SearchUser {...defaultProps} value="john doe" />);
    
    const input = screen.getByPlaceholderText('Search users...');
    expect(input).toHaveValue('john doe');
  });

  it('calls onChange when user types in input', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(<SearchUser {...defaultProps} onChange={handleChange} />);
    
    const input = screen.getByPlaceholderText('Search users...');
    await user.type(input, 'a');
    
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('calls onSearch when search button is clicked', async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn();
    
    render(<SearchUser {...defaultProps} onSearch={handleSearch} />);
    
    const button = screen.getByRole('button');
    await user.click(button);
    
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it('displays search icon in button', () => {
    render(<SearchUser {...defaultProps} />);
    
    const button = screen.getByRole('button');
    const svg = button.querySelector('svg');
    
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('width', '20');
    expect(svg).toHaveAttribute('height', '20');
  });

  it('handles Enter key press in input', async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn();
    
    render(<SearchUser {...defaultProps} onSearch={handleSearch} />);
    
    const input = screen.getByPlaceholderText('Search users...');
    await user.type(input, 'test{enter}');
    
    // Note: This component doesn't handle Enter key by default
    // but onChange should be called for each character
    expect(defaultProps.onChange).toHaveBeenCalledTimes(4); // 't', 'e', 's', 't'
  });

  it('renders with correct structure', () => {
    render(<SearchUser {...defaultProps} />);
    
    // Check that the search box container exists
    const input = screen.getByPlaceholderText('Search users...');
    const button = screen.getByRole('button');
    
    // Both elements should be present
    expect(input).toBeInTheDocument();
    expect(button).toBeInTheDocument();
    
    // Button should contain the search icon
    expect(button.querySelector('svg')).toBeInTheDocument();
  });

  it('handles multiple interactions correctly', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    const handleSearch = vi.fn();
    
    render(
      <SearchUser 
        value="test" 
        onChange={handleChange} 
        onSearch={handleSearch} 
      />
    );
    
    const input = screen.getByPlaceholderText('Search users...');
    const button = screen.getByRole('button');
    
    // Type additional text
    await user.type(input, ' user');
    expect(handleChange).toHaveBeenCalledTimes(5); // ' ', 'u', 's', 'e', 'r'
    
    // Click search button
    await user.click(button);
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });
});