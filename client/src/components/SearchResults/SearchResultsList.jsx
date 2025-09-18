import React, { useState } from 'react';
import styled from 'styled-components';

const SearchResultsContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 8px;
`;

const SearchHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  background: ${props => props.theme.colors.sidebar};
`;

const SearchTitle = styled.h3`
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  flex: 1;
`;

const ClearButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.muted};
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.9rem;
  
  &:hover {
    background: ${props => props.theme.colors.border};
    color: ${props => props.theme.colors.text};
  }
`;

const ResultItem = styled.div`
  display: flex;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  transition: background 0.2s;

  &:hover {
    background: ${props => props.theme.colors.border};
  }

  &:last-child {
    border-bottom: none;
  }
`;

const Avatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-weight: 600;
  color: white;
  font-size: 1.1rem;
`;

const UserInfo = styled.div`
  flex: 1;
`;

const UserName = styled.div`
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`;

const UserEmail = styled.div`
  font-size: 0.9rem;
  color: ${props => props.theme.colors.muted};
`;

const NoResults = styled.div`
  padding: 24px 16px;
  text-align: center;
  color: ${props => props.theme.colors.muted};
  font-style: italic;
`;

const SearchResultsList = ({ results, onSelect, onClearSearch }) => {
  const getFirstChar = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  const UserResultItem = ({ user, onClick }) => {
    const [imageError, setImageError] = useState(false);

    // Handle image loading error
    const handleImageError = () => {
      setImageError(true);
    };

    // Reset image error when user changes
    React.useEffect(() => {
      setImageError(false);
    }, [user]);

    return (
      <ResultItem onClick={onClick}>
        <Avatar>
          {user.avatar && !imageError ? (
            <img 
              src={user.avatar} 
              alt={user.name} 
              style={{ width: '100%', height: '100%', borderRadius: '50%' }}
              onError={handleImageError}
            />
          ) : (
            getFirstChar(user.name)
          )}
        </Avatar>
        <UserInfo>
          <UserName>{user.name}</UserName>
          <UserEmail>{user.email}</UserEmail>
        </UserInfo>
      </ResultItem>
    );
  };

  const handleUserSelect = (user) => {
    // Convert backend user format to frontend format
    const selectedUser = {
      id: user.id,
      name: user.name,
      lastMessage: '',
      time: '',
      avatar: user.avatar || '',
      email: user.email,
      isOnline: user.isOnline
    };
    onSelect(selectedUser);
    onClearSearch(); // Hide search results after selection
  };

  return (
    <SearchResultsContainer>
      <SearchHeader>
        <SearchTitle>Search Results ({results.length})</SearchTitle>
        <ClearButton onClick={onClearSearch}>Clear</ClearButton>
      </SearchHeader>
      
      {results.length === 0 ? (
        <NoResults>No users found</NoResults>
      ) : (
        results.map((user) => (
          <UserResultItem 
            key={user.id} 
            user={user}
            onClick={() => handleUserSelect(user)}
          />
        ))
      )}
    </SearchResultsContainer>
  );
};

export default SearchResultsList;