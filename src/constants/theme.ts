export const lightTheme = {
    background: '#F3F4F6',
    surface: '#FFFFFF',
    text: '#1F2937',
    textSecondary: '#6B7280',
    primary: '#8B5CF6',
    secondary: '#EC4899',
    border: '#E5E7EB',
    danger: '#EF4444',
    dangerSurface: '#FEF2F2',
    dangerBorder: '#FECACA',
    cardShadow: '#000',
    inputBackground: '#FFFFFF',
    inputBorder: '#D1D5DB',
};

export const darkTheme = {
    background: '#111827',
    surface: '#1F2937',
    text: '#F9FAFB',
    textSecondary: '#9CA3AF',
    primary: '#A78BFA',
    secondary: '#F472B6',
    border: '#374151',
    danger: '#F87171',
    dangerSurface: '#450A0A',
    dangerBorder: '#7F1D1D',
    cardShadow: '#000',
    inputBackground: '#374151',
    inputBorder: '#4B5563',
};

export const getTheme = (isDarkMode: boolean) => isDarkMode ? darkTheme : lightTheme;
