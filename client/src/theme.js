import { createTheme } from '@mui/material/styles';

// Single source of truth for the portal's look. Layout/behaviour is untouched;
// this only restyles MUI components globally.
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#4f46e5', light: '#818cf8', dark: '#3730a3' },
    secondary: { main: '#06b6d4' },
    success: { main: '#16a34a' },
    warning: { main: '#f59e0b' },
    error: { main: '#e11d48' },
    background: { default: '#f4f6fb', paper: '#ffffff' },
    text: { primary: '#1e293b', secondary: '#64748b' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "'Inter', 'Mulish', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(90deg, #4f46e5 0%, #7c3aed 55%, #06b6d4 120%)',
          boxShadow: '0 4px 20px rgba(79,70,229,.28)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { borderRight: '1px solid #e8ebf3', background: '#ffffff' },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          margin: '3px 10px',
          borderRadius: 10,
          transition: 'all .2s ease',
          '&:hover': { background: 'rgba(79,70,229,.08)', transform: 'translateX(3px)' },
          '&.Mui-selected': {
            background: 'linear-gradient(90deg, rgba(79,70,229,.16), rgba(124,58,237,.08))',
            color: '#4f46e5',
            fontWeight: 700,
            '& .MuiListItemIcon-root': { color: '#4f46e5' },
            '&:hover': { background: 'linear-gradient(90deg, rgba(79,70,229,.2), rgba(124,58,237,.1))' },
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, transition: 'transform .15s ease, box-shadow .2s ease', '&:hover': { transform: 'translateY(-1px)' } },
        contained: { boxShadow: '0 4px 12px rgba(79,70,229,.25)', '&:hover': { boxShadow: '0 6px 18px rgba(79,70,229,.35)' } },
      },
    },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 14 } } },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 16, boxShadow: '0 2px 14px rgba(30,41,59,.07)', transition: 'transform .2s ease, box-shadow .2s ease', '&:hover': { boxShadow: '0 8px 26px rgba(30,41,59,.12)' } },
      },
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 18, margin: 16 } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10, background: '#fff' } } },
    MuiTableContainer: { styleOverrides: { root: { borderRadius: 14, boxShadow: '0 2px 14px rgba(30,41,59,.07)', overflowX: 'auto' } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 700 } } },
    MuiTableRow: { styleOverrides: { root: { '&:hover': { backgroundColor: 'rgba(79,70,229,.035)' } } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 8, fontSize: 12 } } },
  },
});

export default theme;
