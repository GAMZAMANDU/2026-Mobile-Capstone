import React, { createContext, useContext } from 'react';

export const GUEST_USER_ID = '00000000-0000-0000-0000-000000000001';

const GUEST_USER = {
  id: GUEST_USER_ID,
  email: `${GUEST_USER_ID}@kakao.pod`,
  user_metadata: { username: `user_${GUEST_USER_ID.slice(0, 8)}` },
};

interface AuthContextType {
  loading: boolean;
  user: typeof GUEST_USER;
}

const AuthContext = createContext<AuthContextType>({ loading: false, user: GUEST_USER });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <AuthContext.Provider value={{ loading: false, user: GUEST_USER }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
