// Shared presentational building blocks for the redesigned portal.
// Purely visual: no data fetching, no routing. Pages pass their own handlers/data.
import React from 'react';
import { Box, Typography, Paper, Avatar, Chip, Stack, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';

/** Offsets content from the fixed sidebar (240px from md up) and the app bar. */
export const PageShell = ({ children, maxWidth = 1600, sx }) => (
  <Box sx={{ ml: { xs: 0, md: '256px' }, px: { xs: 1.5, sm: 3 }, pt: { xs: 1, sm: 2 }, pb: 4, maxWidth: { md: `calc(${maxWidth}px + 256px)` }, boxSizing: 'border-box', ...sx }}>
    {children}
  </Box>
);

/** Gradient hero header with title, subtitle and an action slot. */
export const PageHeader = ({ title, subtitle, icon, actions, children }) => (
  <Paper elevation={0} sx={{
    mb: 3, p: { xs: 2, sm: 3 }, color: '#fff', borderRadius: 4, position: 'relative', overflow: 'hidden',
    background: 'linear-gradient(120deg,#4f46e5 0%,#7c3aed 60%,#06b6d4 130%)',
    boxShadow: '0 12px 30px rgba(79,70,229,.25)',
    '&::after': { content: '""', position: 'absolute', right: -40, top: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,.12)' },
  }}>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} justifyContent="space-between" sx={{ position: 'relative', zIndex: 1 }}>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0 }}>
        {icon && <Avatar sx={{ bgcolor: 'rgba(255,255,255,.2)', color: '#fff', width: 48, height: 48 }}>{icon}</Avatar>}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.2 }}>{title}</Typography>
          {subtitle && <Typography variant="body2" sx={{ opacity: .85, mt: .5 }}>{subtitle}</Typography>}
        </Box>
      </Stack>
      {actions && <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', '& .MuiButton-root': { bgcolor: '#fff', color: 'primary.main', '&:hover': { bgcolor: '#eef2ff' } } }}>{actions}</Box>}
    </Stack>
    {children}
  </Paper>
);

/** Small KPI tile. `color` is any CSS color. */
export const StatCard = ({ icon, label, value, color = '#4f46e5', hint }) => (
  <Paper elevation={0} sx={{
    p: 2, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 3, border: '1px solid #e8ebf3',
    transition: 'transform .2s, box-shadow .2s', '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 24px rgba(30,41,59,.1)' },
  }}>
    <Avatar variant="rounded" sx={{ bgcolor: `${color}1f`, color, width: 48, height: 48, borderRadius: 2.5 }}>{icon}</Avatar>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.1 }}>{value}</Typography>
      <Typography variant="body2" color="text.secondary" noWrap>{label}</Typography>
      {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
    </Box>
  </Paper>
);

/** Responsive grid for StatCards / cards: 1 col phone, 2 tablet, `cols` desktop. */
export const CardGrid = ({ children, cols = 4, min = 240, sx }) => (
  <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: `repeat(${cols},1fr)` }, ...sx }}>{children}</Box>
);

/** White rounded surface for tables/forms. */
export const Panel = ({ title, action, children, sx, noPad }) => (
  <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid #e8ebf3', overflow: 'hidden', mb: 3, ...sx }}>
    {(title || action) && (
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} sx={{ px: 2.5, py: 1.75, borderBottom: '1px solid #eef0f6' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{title}</Typography>
        {action}
      </Stack>
    )}
    <Box sx={{ p: noPad ? 0 : 2.5 }}>{children}</Box>
  </Paper>
);

export const EmptyState = ({ title = 'Nothing here yet', hint }) => (
  <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
    <Typography variant="h6" sx={{ fontWeight: 600 }}>{title}</Typography>
    {hint && <Typography variant="body2">{hint}</Typography>}
  </Box>
);

export const StatusChip = ({ label, tone }) => {
  const map = { success: ['#16a34a', '#dcfce7'], warning: ['#b45309', '#fef3c7'], error: ['#be123c', '#ffe4e6'], info: ['#4338ca', '#e0e7ff'], default: ['#475569', '#e2e8f0'] };
  const [c, bg] = map[tone] || map.default;
  return <Chip size="small" label={label} sx={{ color: c, bgcolor: bg, fontWeight: 700 }} />;
};

/** true below the md breakpoint: use to swap a table for a card list. */
export const useIsMobile = () => useMediaQuery(useTheme().breakpoints.down('md'));
