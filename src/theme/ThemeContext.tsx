import React, { createContext, useContext, useMemo, useState } from 'react';
import { THEMES, type AppTheme, type ThemeId } from './themes';

interface ThemeContextValue {
  theme: AppTheme;
  setThemeId: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: THEMES.claro,
  setThemeId: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [themeId, setThemeId] = useState<ThemeId>('claro');
  const value = useMemo(
    () => ({ theme: THEMES[themeId], setThemeId }),
    [themeId]
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

/** Crea estilos dependientes del tema y los memoriza. */
export function useThemedStyles<T>(factory: (theme: AppTheme) => T): T {
  const { theme } = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => factory(theme), [theme]);
}
