import React from 'react';
import styled from 'styled-components';

const StyledButton = styled.button`
  background: #1976d2;
  color: #fff;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
  &:hover {
    background: #1565c0;
  }
`;

const SharedButton = ({ children, ...props }) => (
  <StyledButton {...props}>{children}</StyledButton>
);

export default SharedButton;
