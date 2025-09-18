import React, { useState } from 'react';
import styled from 'styled-components';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { FaGoogle } from 'react-icons/fa';
import { apiService } from '../../services/api';

const LoginContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: ${props => props.theme.colors.background};
  padding: 20px;
`;

const LoginCard = styled.div`
  background: ${props => props.theme.colors.sidebar};
  border-radius: ${props => props.theme.borderRadius};
  box-shadow: ${props => props.theme.shadow};
  padding: 40px;
  max-width: 400px;
  width: 100%;
  text-align: center;
  border: 1px solid ${props => props.theme.colors.border};
`;

const Title = styled.h1`
  color: ${props => props.theme.colors.text};
  margin-bottom: 10px;
  font-size: 2rem;
  font-weight: 600;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.muted};
  margin-bottom: 30px;
  font-size: 1rem;
`;

const LoginButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  padding: 12px 20px;
  background: #4285f4;
  color: white;
  border: none;
  border-radius: ${props => props.theme.borderRadius};
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 20px;

  &:hover {
    background: #3367d6;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(66, 133, 244, 0.3);
  }

  &:active {
    transform: translateY(0);
  }
`;

const OrDivider = styled.div`
  display: flex;
  align-items: center;
  margin: 20px 0;
  
  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${props => props.theme.colors.border};
  }
  
  span {
    margin: 0 15px;
    color: ${props => props.theme.colors.muted};
    font-size: 0.9rem;
  }
`;

const GuestButton = styled.button`
  width: 100%;
  padding: 12px 20px;
  background: transparent;
  color: ${props => props.theme.colors.primary};
  border: 2px solid ${props => props.theme.colors.primary};
  border-radius: ${props => props.theme.borderRadius};
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
  }
`;

const ErrorMessage = styled.div`
  background: #fee;
  color: #c53030;
  padding: 10px;
  border-radius: ${props => props.theme.borderRadius};
  margin-bottom: 20px;
  font-size: 0.9rem;
  border: 1px solid #fed7d7;
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const AppInfo = styled.div`
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid ${props => props.theme.colors.border};
  
  h3 {
    color: ${props => props.theme.colors.text};
    margin-bottom: 10px;
    font-size: 1.1rem;
  }
  
  p {
    color: ${props => props.theme.colors.muted};
    font-size: 0.9rem;
    line-height: 1.5;
  }
`;

function Login({ onLoginSuccess, onGuestLogin }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');
    
    try {
      console.log('Google login success:', credentialResponse);
      
      // Send Google JWT token to our backend
      const response = await apiService.googleAuth(credentialResponse.credential);
      console.log('Backend response:', response);
      
      if (response.user) {
        const userInfo = {
          name: response.user.name || response.user.displayName,
          email: response.user.email,
          avatar: response.user.avatar || response.user.avatarUrl || '',
          provider: 'google',
          id: response.user.id
        };
        
        onLoginSuccess(userInfo);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Backend authentication error:', error);
      setError('Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    console.log('Google login failed');
    setError('Google login failed. Please try again or continue as guest.');
  };

  const handleGuestLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
      const guestName = prompt('Enter your display name:');
      if (!guestName || guestName.trim() === '') {
        setLoading(false);
        return;
      }

      const response = await apiService.guestAuth(guestName.trim());
      console.log('Guest login response:', response);
      
      if (response.user) {
        const userInfo = {
          name: response.user.name || response.user.displayName,
          email: response.user.email,
          avatar: '',
          provider: 'guest',
          id: response.user.id
        };
        
        onGuestLogin(userInfo);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Guest authentication error:', error);
      setError('Guest login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginContainer>
      <LoginCard>
        <Title>Welcome to PingMe</Title>
        <Subtitle>Connect and chat with your friends</Subtitle>
        
        {error && <ErrorMessage>{error}</ErrorMessage>}
        
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          size="large"
          width="100%"
          text="signin_with"
          shape="rectangular"
          disabled={loading}
        />
        
        <OrDivider>
          <span>or</span>
        </OrDivider>
        
        <GuestButton onClick={handleGuestLogin} disabled={loading}>
          {loading ? <LoadingSpinner /> : 'Continue as Guest'}
        </GuestButton>
        
        <AppInfo>
          <h3>About PingMe</h3>
          <p>
            A modern chat application that lets you connect with friends and family. 
            Sign in with Google for the full experience or continue as a guest to explore.
          </p>
        </AppInfo>
      </LoginCard>
    </LoginContainer>
  );
}

export default Login;