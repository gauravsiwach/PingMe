import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import styled from 'styled-components';

const HomeContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: ${props => props.theme.colors.background};
`;

const Title = styled.h1`
  color: ${props => props.theme.colors.primary};
  margin-bottom: 32px;
`;

const Home = ({ onLoginSuccess }) => {
  return (
    <HomeContainer>
      <Title>Welcome to PingMe</Title>
      <GoogleLogin
        onSuccess={onLoginSuccess}
        onError={() => alert('Login Failed')}
        useOneTap
      />
    </HomeContainer>
  );
};

export default Home;
