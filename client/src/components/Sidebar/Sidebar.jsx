import React, { useState } from 'react';
import styled from 'styled-components';
import { FaComments, FaFileAlt, FaCog } from 'react-icons/fa';
import UserProfile from '../Auth/UserProfile';

const SidebarContainer = styled.div`
  width: 90px;
  background: linear-gradient(180deg, #4f8cff 0%, #3762e6 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 0 16px 0;
  border-radius: 24px 0 0 24px;
  box-shadow: 0 2px 16px rgba(79,140,255,0.08);
  min-height: 100vh;
  position: relative;
`;

const UserSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 32px;
`;

const Avatar = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  margin-bottom: 8px;
  border: 3px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.hasImage ? 'transparent' : '#fff'};
  color: #4f8cff;
  font-weight: 600;
  font-size: 18px;
  cursor: pointer;
  transition: transform 0.2s ease;
  
  &:hover {
    transform: scale(1.05);
  }
  
  img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
  }
`;

const Nav = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;
  margin-top: 16px;
`;

const NavIcon = styled.button`
  background: none;
  border: none;
  color: #fff;
  font-size: 2rem;
  cursor: pointer;
  opacity: 0.85;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 1;
  }
`;

const Sidebar = ({ user, onLogout }) => {
  const [profileOpen, setProfileOpen] = useState(false);

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const handleAvatarClick = () => {
    setProfileOpen(!profileOpen);
  };

  return (
    <SidebarContainer>
      <UserSection>
        <Avatar 
          hasImage={!!user?.avatar} 
          onClick={handleAvatarClick}
          title={`${user?.name} - Click for profile`}
        >
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} />
          ) : (
            user ? getInitials(user.name) : 'G'
          )}
        </Avatar>
        
        {user && (
          <UserProfile 
            user={user}
            onLogout={onLogout}
            isOpen={profileOpen}
            onToggle={handleAvatarClick}
          />
        )}
      </UserSection>
      
      <Nav>
        <NavIcon title="Chat"><FaComments /></NavIcon>
        <NavIcon title="Document"><FaFileAlt /></NavIcon>
        <NavIcon title="Settings"><FaCog /></NavIcon>
      </Nav>
    </SidebarContainer>
  );
};

export default Sidebar;
