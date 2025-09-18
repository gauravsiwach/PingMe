import React, { useState } from 'react';
import styled from 'styled-components';
import { FaPaperclip, FaPaperPlane, FaSmile } from 'react-icons/fa';

const InputContainer = styled.div`
  padding: 16px 24px;
  background: ${props => props.theme.colors.sidebar};
  border-top: 1px solid ${props => props.theme.colors.border};
`;

const InputWrapper = styled.div`
  display: flex;
  align-items: center;
  background: ${props => props.theme.colors.background};
  border-radius: 24px;
  padding: 8px 16px;
  gap: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  transition: border-color 0.2s;
  
  &:focus-within {
    border-color: ${props => props.theme.colors.primary};
  }
`;

const MessageInput = styled.input`
  flex: 1;
  border: none;
  background: transparent;
  font-size: 1rem;
  color: ${props => props.theme.colors.text};
  outline: none;
  
  &::placeholder {
    color: ${props => props.theme.colors.muted};
  }
`;

const IconButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.muted};
  cursor: pointer;
  font-size: 1.1rem;
  padding: 4px;
  border-radius: 50%;
  transition: color 0.2s, background 0.2s;
  
  &:hover {
    color: ${props => props.theme.colors.primary};
    background: ${props => props.theme.colors.primary}10;
  }
`;

const SendButton = styled.button`
  background: ${props => props.theme.colors.primary};
  border: none;
  color: white;
  cursor: pointer;
  font-size: 1rem;
  padding: 8px;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }
  
  &:disabled {
    background: ${props => props.theme.colors.muted};
    cursor: not-allowed;
  }
`;

const MessageInputBar = ({ onSend }) => {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim()) {
      onSend(message);
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <InputContainer>
      <InputWrapper>
        <IconButton title="Attach file">
          <FaPaperclip />
        </IconButton>
        <MessageInput
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <IconButton title="Add emoji">
          <FaSmile />
        </IconButton>
        <SendButton onClick={handleSend} disabled={!message.trim()}>
          <FaPaperPlane />
        </SendButton>
      </InputWrapper>
    </InputContainer>
  );
};

export default MessageInputBar;