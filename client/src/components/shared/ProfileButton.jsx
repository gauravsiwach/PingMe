import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import SharedButton from '../shared/Button';

const ProfileContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const Avatar = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  margin-right: 8px;
`;

const Name = styled.span`
  font-weight: 500;
  margin-right: 8px;
`;

const Dropdown = styled.div`
  position: absolute;
  top: 48px;
  right: 0;
  background: #fff;
  border: 1px solid #e3e3e3;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  min-width: 160px;
  z-index: 10;
  padding: 8px 0;
`;

const DropdownItem = styled.div`
  padding: 10px 20px;
  cursor: pointer;
  &:hover {
    background: #f4f6fb;
  }
`;

const ProfileButton = ({ user, onLogout }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  // Close dropdown on outside click
  React.useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <ProfileContainer ref={ref}>
      <Avatar src={user.picture} alt={user.name} onClick={() => setOpen(v => !v)} />
      <Name>{user.name}</Name>
      {open && (
        <Dropdown>
          <DropdownItem as="a" href="/profile">View Profile</DropdownItem>
          <DropdownItem onClick={onLogout}>Logout</DropdownItem>
        </Dropdown>
      )}
    </ProfileContainer>
  );
};

export default ProfileButton;
