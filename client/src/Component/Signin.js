import React from 'react'
import { useNavigate } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { toast } from 'react-toastify';
import {useDispatch,useSelector} from 'react-redux'
import { addUser } from '../store/slices/UserSlice';
import { CircularProgress, FormControl, IconButton, InputAdornment, InputLabel, OutlinedInput } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import GroupsIcon from '@mui/icons-material/Groups';
import PersonIcon from '@mui/icons-material/Person';

const theme = createTheme({ typography: { fontFamily: "'Inter','Mulish',sans-serif" }, shape: { borderRadius: 12 }, palette: { primary: { main: '#4f46e5' } } });

const demoAccounts = [
    { role: 'Admin', email: 'admin@portal.gmail.com', password: 'Admin', color: '#4f46e5', icon: <AdminPanelSettingsIcon fontSize="small" />, blurb: 'Full access: employees, projects, leave approvals, settings.' },
    { role: 'Project Lead', email: 'projectlead@portal.gmail.com', password: 'ProjectLead', color: '#7c3aed', icon: <WorkspacePremiumIcon fontSize="small" />, blurb: 'Supervises projects and approves leave.' },
    { role: 'Team Lead', email: 'teamlead@portal.gmail.com', password: 'Teamlead', color: '#0891b2', icon: <GroupsIcon fontSize="small" />, blurb: 'Leads a team, manages tasks and first-level leave approval.' },
    { role: 'Employee', email: 'useremployee@portal.gmail.com', password: 'Useremployee', color: '#16a34a', icon: <PersonIcon fontSize="small" />, blurb: 'Punch in/out, apply for leave, work on assigned tasks.' },
];

const Signin = () => {
    // the sign-in screen must never scroll the page: lock the document while it is mounted
    React.useEffect(() => {
        document.body.classList.add('no-scroll');
        return () => document.body.classList.remove('no-scroll');
    }, []);
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const fillDemo = (a) => { setEmail(a.email); setPassword(a.password); };
    const dispatch = useDispatch()
    const data = useSelector((state)=>{
        return state.users 
    })
    // console.log("User Data",data);
    const [showPassword, setShowPassword] = React.useState(false);

    const handleClickShowPassword = () => setShowPassword((show) => !show);
  
    const handleMouseDownPassword = (event) => {
      event.preventDefault();
    };
    const navigate = useNavigate()
    const [loading, setLoading] = React.useState(false);
    const handleSubmit = async (event) => {
        event.preventDefault()
        if (loading) return
        setLoading(true)
        const userData = new FormData(event.currentTarget);
        try {
            const res = await fetch(`${process.env.REACT_APP_URL}/users/signin`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: userData.get('email'), password: userData.get('password')
                }),
                credentials: 'include',
                withCredentials: true
            })
            const data = await res.json()

            if (res.status !== 200) {
                setLoading(false)
                toast.success('Invalid credentials', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
            }
            else {
                dispatch(addUser(data))
                localStorage.setItem('_token',data._token)
                localStorage.setItem('_info',data._info)
                toast.success('Log in successfully', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
                navigate('/')
            }
        } catch (err) {
            // network/server failure: re-enable the button so the user can retry
            setLoading(false)
            toast.error('Unable to reach the server. Please try again.', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
        }
    };
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{
                // pinned between the app bar and the viewport edges, so the document itself has nothing to scroll
                position: 'fixed', top: { xs: 56, sm: 64 }, right: 0, bottom: 0, left: { xs: 0, md: '240px' },
                overflowY: 'auto', // only if a very small screen truly cannot fit the content
                display: 'flex',
                px: { xs: 1.5, sm: 3 }, py: { xs: 1.5, sm: 2 }, boxSizing: 'border-box',
                background: 'radial-gradient(circle at 15% 20%, rgba(79,70,229,.22), transparent 45%), radial-gradient(circle at 85% 80%, rgba(6,182,212,.22), transparent 45%), #f4f6fb',
            }}>
                <Box component="main" sx={{
                    width: '100%', maxWidth: 1000, m: 'auto', display: 'grid', gap: { xs: 1.5, sm: 3 }, alignItems: 'start',
                    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0,420px) minmax(0,1fr)' },
                    justifyContent: 'center',
                }}>
                    {/* sign-in card */}
                    <Box sx={{
                        p: { xs: 1.75, sm: 4 }, display: 'flex', flexDirection: 'column', alignItems: 'center',
                        bgcolor: 'rgba(255,255,255,.92)', borderRadius: 4, boxShadow: '0 20px 60px rgba(79,70,229,.18)',
                        width: '100%', maxWidth: { xs: '100%', sm: 480, lg: 'none' }, mx: 'auto', boxSizing: 'border-box',
                    }}>
                        <Avatar sx={{ m: 1, display: { xs: 'none', sm: 'flex' }, width: 56, height: 56, background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', boxShadow: '0 8px 20px rgba(79,70,229,.4)' }}>
                            <LockOutlinedIcon />
                        </Avatar>
                        <Typography component="h1" variant="h5" sx={{ fontWeight: 800, textAlign: 'center', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>Welcome back</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: .5, textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>
                            Sign in to continue to NSL Portal
                        </Typography>
                        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1, width: '100%' }}>
                            <TextField
                                margin="normal" required fullWidth id="email" label="Email" name="email"
                                autoComplete="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)}
                            />
                            <FormControl fullWidth variant="outlined">
                                <InputLabel htmlFor="password">Password</InputLabel>
                                <OutlinedInput
                                    id="password" type={showPassword ? 'text' : 'password'} label="Password" name="password"
                                    value={password} onChange={(e) => setPassword(e.target.value)}
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <IconButton aria-label="toggle password visibility" onClick={handleClickShowPassword} onMouseDown={handleMouseDownPassword} edge="end">
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    }
                                />
                            </FormControl>
                            <Button type="submit" fullWidth variant="contained" size="large" disabled={loading}
                                sx={{ mt: { xs: 2, sm: 3 }, mb: { xs: 0, sm: 1 }, py: { xs: 1, sm: 1.3 }, background: 'linear-gradient(90deg,#4f46e5,#7c3aed)',
                                    '&.Mui-disabled': { background: 'linear-gradient(90deg,#4f46e5,#7c3aed)', opacity: 0.6, color: '#fff' } }}>
                                Sign In
                                {loading && <CircularProgress size={18} thickness={5} sx={{ ml: 1.25, color: '#fff' }} />}
                            </Button>
                        </Box>
                    </Box>

                    {/* demo accounts */}
                    <Box sx={{ width: '100%', maxWidth: { xs: '100%', sm: 480, lg: 'none' }, mx: 'auto' }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: { xs: 1, sm: 0 } }}>Demo accounts (tap to fill)</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, display: { xs: 'none', sm: 'block' } }}>
                            Tap a role to fill the form, then press Sign In to explore the portal as that role.
                        </Typography>
                        <Box sx={{ display: 'grid', gap: { xs: 1, sm: 1.5 }, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' } }}>
                            {demoAccounts.map((a) => (
                                <Box key={a.role} component="button" type="button" onClick={() => fillDemo(a)}
                                    sx={{
                                        textAlign: 'left', cursor: 'pointer', font: 'inherit', p: { xs: 1, sm: 2 }, borderRadius: 3, bgcolor: '#fff', minWidth: 0,
                                        border: '1px solid', borderColor: email === a.email ? a.color : '#e8ebf3',
                                        boxShadow: email === a.email ? `0 0 0 3px ${a.color}33` : '0 2px 10px rgba(30,41,59,.06)',
                                        transition: 'box-shadow .2s, border-color .2s', '&:hover': { borderColor: a.color, boxShadow: `0 6px 18px ${a.color}33` },
                                    }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: { xs: .25, sm: 1 } }}>
                                        <Avatar sx={{ display: { xs: 'none', sm: 'flex' }, width: 34, height: 34, bgcolor: `${a.color}22`, color: a.color }}>{a.icon}</Avatar>
                                        <Typography sx={{ fontWeight: 700, flexGrow: 1 }}>{a.role}</Typography>
                                        <Typography variant="caption" sx={{ display: { xs: 'block', sm: 'none' } }}><b>Password:</b> {a.password}</Typography>
                                    </Box>
                                    <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>{a.blurb}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1, fontSize: 13, overflowWrap: "anywhere" }}><b>Email:</b> {a.email}</Typography>
                                    <Typography variant="body2" sx={{ fontSize: 13, display: { xs: 'none', sm: 'block' } }}><b>Password:</b> {a.password}</Typography>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </Box>
            </Box>
        </ThemeProvider>
    )
}

export default Signin



