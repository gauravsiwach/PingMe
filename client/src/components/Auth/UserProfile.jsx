import React from 'react';
import styled from 'styled-components';
import { FaSignOutAlt, FaCog, FaUser } from 'react-icons/fa';

const ProfileContainer = styled.div`
  position: relative;
  display: inline-block;
`;

const ProfileButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: transparent;
  border: none;
  border-radius: ${props => props.theme.borderRadius};
  cursor: pointer;
  transition: background 0.2s ease;
  color: ${props => props.theme.colors.text};

  &:hover {
    background: ${props => props.theme.colors.border};
  }
`;

const Avatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 14px;
  
  img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
  }
`;

const UserName = styled.span`
  font-weight: 500;
  font-size: 14px;
`;

const DropdownMenu = styled.div`
  position: fixed;
  top: 80px;
  right: 20px;
  background: ${props => props.theme.colors.sidebar};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius};
  box-shadow: ${props => props.theme.shadow};
  min-width: 200px;
  z-index: 1000;
  overflow: hidden;
  opacity: ${props => props.isOpen ? 1 : 0};
  visibility: ${props => props.isOpen ? 'visible' : 'hidden'};
  transform: translateY(${props => props.isOpen ? '0' : '-10px'});
  transition: all 0.2s ease;
`;

const DropdownItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: none;
  border: none;
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
  }

  &.logout {
    color: #e53e3e;
    border-top: 1px solid ${props => props.theme.colors.border};
  }
`;

const UserEmail = styled.div`
  padding: 12px 16px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  
  .name {
    font-weight: 600;
    color: ${props => props.theme.colors.text};
    margin-bottom: 2px;
  }
  
  .email {
    font-size: 12px;
    color: ${props => props.theme.colors.muted};
  }
`;

function UserProfile({ user, onLogout, isOpen, onToggle }) {
  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <ProfileContainer>
      <ProfileButton onClick={onToggle}>
        <Avatar>
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} />
          ) : (
            getInitials(user.name)
          )}
        </Avatar>
        <UserName>{user.name}</UserName>
      </ProfileButton>
      
      <DropdownMenu isOpen={isOpen}>
        <UserEmail>
          <div className="name">{user.name}</div>
          <div className="email">{user.email}</div>
        </UserEmail>
        
        <DropdownItem>
          <FaUser />
          Profile Settings
        </DropdownItem>
        
        <DropdownItem>
          <FaCog />
          Preferences
        </DropdownItem>
        
        <DropdownItem className="logout" onClick={onLogout}>
          <FaSignOutAlt />
          Sign Out
        </DropdownItem>
      </DropdownMenu>
    </ProfileContainer>
  );
}

export default UserProfile;