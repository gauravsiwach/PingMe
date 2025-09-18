import React from 'react';
import styled from 'styled-components';

const StyledInput = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 2px solid ${props => props.theme.colors.primary};
  border-radius: 4px;
  font-size: 1rem;
  margin: 8px 0;
  box-sizing: border-box;
  background: ${props => props.theme.colors.main};
  color: ${props => props.theme.colors.text};
`;

const SharedInput = (props) => <StyledInput {...props} />;

export default SharedInput;
