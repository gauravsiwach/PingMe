import { vi } from 'vitest';

// Mock API service
export const mockApiService = {
  searchUsers: vi.fn(),
  getCurrentUser: vi.fn(),
  getUserProfile: vi.fn(),
  createConversation: vi.fn(),
  getConversations: vi.fn(),
  getMessages: vi.fn(),
  sendMessage: vi.fn(),
  markMessageAsRead: vi.fn(),
  deleteMessage: vi.fn(),
  updateUserProfile: vi.fn(),
  authenticateUser: vi.fn(),
  logout: vi.fn(),
};

// Mock SignalR connection
export const mockSignalRConnection = {
  start: vi.fn().mockResolvedValue(undefined),
  stop: vi.fn().mockResolvedValue(undefined),
  invoke: vi.fn().mockResolvedValue(undefined),
  on: vi.fn(),
  off: vi.fn(),
  onreconnecting: vi.fn(),
  onreconnected: vi.fn(),
  onclose: vi.fn(),
  state: 'Connected',
};

// Mock HubConnectionBuilder
export const mockHubConnectionBuilder = {
  withUrl: vi.fn().mockReturnThis(),
  withAutomaticReconnect: vi.fn().mockReturnThis(),
  build: vi.fn().mockReturnValue(mockSignalRConnection),
};

// Mock Google OAuth
export const mockGoogleOAuth = {
  useGoogleLogin: vi.fn(),
  GoogleLogin: vi.fn(({ onSuccess, onError }) => (
    <div 
      data-testid="google-login-button"
      onClick={() => onSuccess({ credential: 'mock-credential' })}
    >
      Sign in with Google
    </div>
  )),
};

// Mock JWT decode
export const mockJwtDecode = vi.fn().mockReturnValue({
  sub: '1',
  name: 'Test User',
  email: 'test@example.com',
  picture: 'https://example.com/avatar.jpg',
});

// Mock localStorage methods
export const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

// Mock React Router hooks
export const mockNavigate = vi.fn();
export const mockLocation = { pathname: '/', search: '', hash: '', state: null };
export const mockParams = {};

// Mock notifications hook
export const mockUseNotifications = vi.fn(() => ({
  notifications: [],
  addNotification: vi.fn(),
  removeNotification: vi.fn(),
  clearNotifications: vi.fn(),
}));

// Reset all mocks helper
export const resetAllMocks = () => {
  vi.resetAllMocks();
  Object.values(mockApiService).forEach(mock => mock.mockReset());
  Object.values(mockSignalRConnection).forEach(mock => {
    if (typeof mock === 'function') mock.mockReset();
  });
  mockJwtDecode.mockReset();
  mockNavigate.mockReset();
  mockUseNotifications.mockReset();
};