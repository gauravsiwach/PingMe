import React from 'react';
import styled from 'styled-components';

const SearchBox = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  border: 2px solid ${props => props.theme.colors.primary};
  border-radius: 8px;
  padding: 2px 4px;
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 8px 12px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 4px;
  font-size: 1rem;
  background: ${props => props.theme.colors.main};
  color: ${props => props.theme.colors.text};
`;

const SearchButton = styled.button`
  background: ${props => props.theme.colors.primary};
  color: #fff;
  border: none;
  border-radius: 4px;
  padding: 8px 12px;
  margin-left: 8px;
  cursor: pointer;
  font-size: 1rem;
  display: flex;
  align-items: center;
  transition: background 0.2s;
  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }
`;

const SearchIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const SearchUser = ({ value, onChange, onSearch }) => (
  <SearchBox>
    <SearchInput
      placeholder="Search users..."
      value={value}
      onChange={onChange}
    />
    <SearchButton onClick={onSearch}>
      <SearchIcon />
    </SearchButton>
  </SearchBox>
);

export default SearchUser;
