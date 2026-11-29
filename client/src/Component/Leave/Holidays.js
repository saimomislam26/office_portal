import React, { useEffect, useState } from 'react'
import { styled } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import AddIcon from '@mui/icons-material/Add';
import Typography from '@mui/material/Typography';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import PropTypes from 'prop-types';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CloseIcon from '@mui/icons-material/Close';
import TextField from '@mui/material/TextField';

// importing Date picker component
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { toast } from 'react-toastify';
import Cookies from 'js-cookie';
import userInfo from "../Hook/useUseInfo"
import Loading from '../Hook/Loading/Loading';
import EventIcon from '@mui/icons-material/Event';
import UpcomingIcon from '@mui/icons-material/EventAvailable';
import HistoryIcon from '@mui/icons-material/History';
import { PageShell, PageHeader, StatCard, CardGrid, Panel, EmptyState, StatusChip } from '../shared/ui';
// table cell styling
const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: 'white',
        color: theme.palette.common.black,
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: 14,
    },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
        backgroundColor: theme.palette.action.hover,
    },
    // hide last border
    '&:last-child td, &:last-child th': {
        border: 0,
    },
}));

// Modal Styling
const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
        padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
        padding: theme.spacing(1),
    },
}));

function BootstrapDialogTitle(props) {
    const { children, onClose, ...other } = props;

    return (
        <DialogTitle sx={{ m: 0, p: 2 }} {...other}>
            {children}
            {onClose ? (
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: (theme) => theme.palette.grey[500],
                    }}
                >
                    <CloseIcon />
                </IconButton>
            ) : null}
        </DialogTitle>
    );
}


BootstrapDialogTitle.propTypes = {
    children: PropTypes.node,
    onClose: PropTypes.func.isRequired,
};

function createData(No, title, holiday, day) {
    return { No, title, holiday, day };
}

const rows = [
    createData(1, "Office Tour", '9 Jan 2023', 'Monday'),
    createData(2, "International Mother Language day", '21 feb 2023', 'Tuesday'),
    createData(3, "Sab-e-barat", '8 mar 2023', 'Tuesday'),
    createData(4, "Shok dibos", '17 mar 2023', 'Fiday'),
];

const Holidays = () => {
    const jwt = localStorage.getItem('_token');
    const userInformaiton = userInfo()

    const [loading, setLoading] = useState(false)
    const [open, setOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);

    const [holidayInput, setHolidayInput] = useState({
        holidayName: "",
        holidayDate: "",
        holidayEndDate: ""
    })
    const [holidayInfo, setHolidayInfo] = useState([])
    const [singleHolidayInfo, setSingleHolidayInfo] = useState({
        holidayName: "",
        holidayDate: ""
    })
    const [selectedDate, setSelectedDate] = useState({
        startDate: null,
        endDate: null
    })

    const [toggle, setToggle] = useState('')
    const [eidtId, setEditId] = useState('')


    // For Action icon open
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    // For Action icon close
    const handleClose = () => {
        // setEditId("")
        setAnchorEl(null);
    };
    // For Modal open
    const handleClickOpen = () => {
        setOpen(true);
    };
    // For Modal Close
    const handleClickClose = () => {
        setHolidayInput({
            holidayName: "",
            holidayDate: "",
            holidayEndDate: ""
        })
        setSelectedDate(null)
        setToggle('')
        setOpen(false);
    };
    const settings = ['Edit', 'Delete'];
    const menu = (
        <Menu
            sx={{ mt: '45px' }}
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
                vertical: 'top',
                horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleClose}
        >
            <MenuItem onClick={() => {
                setToggle('Edit')
                handleClickOpen()
                handleClose()
                getSingleHoliday()
            }}>
                <Typography textAlign="center">Edit</Typography>
            </MenuItem>
            <MenuItem onClick={() => {
                setToggle('Delete')
                deleteHoliday()
                handleClose()

            }}>
                <Typography textAlign="center">Delete</Typography>
            </MenuItem>
        </Menu>
    )
    const getSingleHoliday = async () => {
        setLoading(true)
        const res = await fetch(`${process.env.REACT_APP_URL}/holiday/getsingleholiday/${eidtId}`, {
            method: "get",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + jwt
            },
        })
        const data = await res.json()
        if (res.status === 200) {
            setHolidayInput({
                holidayName: data[0].holidayName,
                holidayDate: data[0].date,
                holidayEndDate: data[0].endDate
            })
            // setSelectedDate(data[0].date)
            setLoading(false)
        } else {
            setLoading(false)
            toast.warning(data.message, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
        }
    }

    const updateHoliday = async () => {
        setLoading(true)
        const res = await fetch(`${process.env.REACT_APP_URL}/holiday/updatesingleholiday/${eidtId}`, {
            method: "put",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + jwt
            },
            body: JSON.stringify(holidayInput)
        })
        const data = await res.json()
        if (res.status === 200) {
            toast.success('Created Successfully', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
            setHolidayInput({
                holidayName: "",
                holidayDate: "",
                holidayEndDate: ""
            })
            setSelectedDate(null)
            handleClickClose()
            setLoading(false)
            getAllHoliday()
        } else {
            toast.warning(data.message, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
            handleClickClose()
            setLoading(false)
        }
    }


    const deleteHoliday = async () => {
        setLoading(true)
        const res = await fetch(`${process.env.REACT_APP_URL}/holiday/deleteholiday/${eidtId}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + jwt
            },
            credentials: 'include'
        })
        const data = await res.json()
        if (res.status === 200) {
            toast.success('Deleted Successfully', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
            handleClose()
            setLoading(false)
            getAllHoliday()
            setEditId("")
        } else {
            toast.warning("Something Went wrong", { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
            handleClose()
            setLoading(false)
            setEditId("")
        }
    }
    // Check if there is any null or empty string in create employee field 
    function isEmptyObject(o) {
        return Object.keys(o).some(function (x) {
            return o[x] === '' || o[x] === null;
        });
    }

    const createHoliday = async () => {
        if (isEmptyObject(holidayInput)) return toast.warning('Fill All the fields', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
        setLoading(true)

        const res = await fetch(`${process.env.REACT_APP_URL}/holiday/createholiday`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + jwt
            },
            body: JSON.stringify(holidayInput),
            credentials: 'include',
            // withCredentials: true
        })

        const data = await res.json()
        if (res.status === 201) {
            toast.success('Created Successfully', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
            setHolidayInput({
                holidayName: "",
                holidayDate: "",
                holidayEndDate: ""
            })
            setSelectedDate(null)
            handleClickClose()
            setLoading(false)
            getAllHoliday()
        } else {
            toast.warning(data.message, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
            handleClickClose()
            setLoading(false)
        }
    }

    const formattedDate = (param) => {
        const date = new Date(param);
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        const convertedDate = date.toLocaleDateString('en-US', options);
        return convertedDate
    }

    const formattedDay = (param) => {
        const date = new Date(param);

        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayOfWeek = daysOfWeek[date.getDay()];
        return dayOfWeek
    }

    const getAllHoliday = async () => {
        setLoading(true)
        const res = await fetch(`${process.env.REACT_APP_URL}/holiday/getallholiday`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + jwt
            },
        })
        const data = await res.json()
        if (res.status === 200) {
            setLoading(false)
            setHolidayInfo(data)
        } else {
            setLoading(false)
            toast.warning(data.message, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
        }

    }

    useEffect(() => {
        getAllHoliday()
    }, [])

    // ---- presentation helpers (no data/logic changes) ----
    const isAdmin = userInformaiton.role.alias === "Admin"
    const today = new Date(new Date().setHours(0, 0, 0, 0))
    const shortDate = (p) => new Date(p).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
    const monthKey = (p) => new Date(p).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    const sorted = [...holidayInfo].sort((x, y) => new Date(x.startDate) - new Date(y.startDate))
    const upcoming = sorted.filter(h => new Date(h.endDate || h.startDate) >= today)
    const nextHoliday = upcoming[0]
    const daysUntil = nextHoliday ? Math.max(0, Math.ceil((new Date(nextHoliday.startDate) - today) / 86400000)) : null
    const grouped = sorted.reduce((acc, h) => {
        const k = monthKey(h.startDate)
        ;(acc[k] = acc[k] || []).push(h)
        return acc
    }, {})

    return (
        <>
            {loading ? <Loading /> : (
                <PageShell>
                    <PageHeader
                        title={`Holidays ${new Date().getFullYear()}`}
                        subtitle={nextHoliday ? `Next: ${nextHoliday.holidayName} ${daysUntil === 0 ? 'starts today' : `in ${daysUntil} day${daysUntil === 1 ? '' : 's'}`}` : 'No upcoming holidays'}
                        icon={<EventIcon />}
                        actions={isAdmin ? (
                            <Button variant="contained" startIcon={<AddIcon />} onClick={handleClickOpen}>
                                Add Holiday
                            </Button>
                        ) : null}
                    />
                    <CardGrid cols={3} sx={{ mb: 3 }}>
                        <StatCard icon={<EventIcon />} label="Total holidays" value={holidayInfo.length} />
                        <StatCard icon={<UpcomingIcon />} label="Upcoming" value={upcoming.length} color="#16a34a" />
                        <StatCard icon={<HistoryIcon />} label="Past" value={holidayInfo.length - upcoming.length} color="#f59e0b" />
                    </CardGrid>

                    {holidayInfo.length === 0 ? <Panel><EmptyState title="No holidays added" hint={isAdmin ? 'Use “Add Holiday” to create one.' : undefined} /></Panel> : null}

                    {Object.entries(grouped).map(([month, list]) => (
                        <Box key={month} sx={{ mb: 3 }}>
                            <Typography variant="overline" sx={{ fontWeight: 800, color: 'text.secondary', letterSpacing: 1.5 }}>{month}</Typography>
                            <Box sx={{ mt: 1, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' } }}>
                                {list.map((row) => {
                                    const isPast = new Date(row.endDate || row.startDate) < today
                                    const isNext = nextHoliday && nextHoliday._id === row._id
                                    const sameDay = shortDate(row.startDate) === shortDate(row.endDate)
                                    return (
                                        <Paper key={row._id || row.holidayName} elevation={0} sx={{
                                            p: 2, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 3,
                                            border: isNext ? '2px solid #4f46e5' : '1px solid #e8ebf3',
                                            opacity: isPast ? .6 : 1,
                                            transition: 'transform .2s, box-shadow .2s',
                                            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 24px rgba(30,41,59,.1)' },
                                        }}>
                                            <Box sx={{
                                                flexShrink: 0, width: 62, textAlign: 'center', borderRadius: 2.5, overflow: 'hidden',
                                                border: '1px solid #e8ebf3',
                                            }}>
                                                <Box sx={{ bgcolor: isPast ? '#94a3b8' : '#4f46e5', color: '#fff', fontSize: 11, fontWeight: 700, py: .3, textTransform: 'uppercase' }}>
                                                    {new Date(row.startDate).toLocaleDateString('en-US', { month: 'short' })}
                                                </Box>
                                                <Typography sx={{ fontSize: 24, fontWeight: 800, lineHeight: 1.5 }}>{new Date(row.startDate).getDate()}</Typography>
                                            </Box>
                                            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                                                <Typography sx={{ fontWeight: 700 }} noWrap>{row.holidayName}</Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {formattedDay(row.date)} · {sameDay ? formattedDate(row.startDate) : `${shortDate(row.startDate)} → ${formattedDate(row.endDate)}`}
                                                </Typography>
                                                <Box sx={{ mt: .5 }}>
                                                    {isNext ? <StatusChip tone="info" label="Next up" /> : isPast ? <StatusChip label="Past" /> : <StatusChip tone="success" label="Upcoming" />}
                                                </Box>
                                            </Box>
                                            {isAdmin ? (
                                                <IconButton aria-label="settings" onClick={(e) => {
                                                    handleClick(e)
                                                    setEditId(row._id)
                                                }}>
                                                    <MoreVertIcon />
                                                </IconButton>
                                            ) : null}
                                        </Paper>
                                    )
                                })}
                            </Box>
                        </Box>
                    ))}
                    {isAdmin ? menu : null}

                    {/* Modal */}
                    <BootstrapDialog
                        onClose={handleClickClose}
                        aria-labelledby="customized-dialog-title"
                        open={open}
                        fullWidth maxWidth="xs"
                    >
                        <BootstrapDialogTitle id="customized-dialog-title" className="text-center" onClose={handleClickClose}>
                            {toggle === 'Edit' ? 'Update Holiday' : 'Add Holiday'}
                        </BootstrapDialogTitle>
                        <DialogContent >
                            <TextField id="outlined-search" label="Holiday Name *" value={holidayInput.holidayName} type="search" fullWidth sx={{ mt: 1 }} onChange={(e) => { setHolidayInput({ ...holidayInput, holidayName: e.target.value }) }} />
                            <LocalizationProvider dateAdapter={AdapterDayjs} >
                                <DemoContainer components={['DatePicker']} >
                                    <DatePicker label="From *" value={selectedDate?.startDate} sx={{ width: '100%' }} onChange={(e) => {
                                        if (e?.['$d']) {
                                            setHolidayInput({ ...holidayInput, holidayDate: e.$d })
                                            setSelectedDate({ ...selectedDate, startDate: e })
                                        }
                                    }} />
                                </DemoContainer>
                            </LocalizationProvider>
                            <LocalizationProvider dateAdapter={AdapterDayjs} >
                                <DemoContainer components={['DatePicker']} >
                                    <DatePicker label="To *" value={selectedDate?.endDate} sx={{ width: '100%' }} onChange={(e) => {
                                        if (e?.['$d']) {
                                            setHolidayInput({ ...holidayInput, holidayEndDate: e.$d })
                                            setSelectedDate({ ...selectedDate, endDate: e })
                                        }
                                    }} />
                                </DemoContainer>
                            </LocalizationProvider>
                        </DialogContent>
                        {
                            toggle === 'Edit' ?
                                <DialogActions sx={{ display: "flex", justifyContent: "center" }}>
                                    <Button variant="contained" sx={{ borderRadius: "50px", width: 150 }} autoFocus onClick={updateHoliday}>
                                        Update
                                    </Button>
                                </DialogActions> :
                                <DialogActions sx={{ display: "flex", justifyContent: "center" }}>
                                    <Button variant="contained" sx={{ borderRadius: "50px", width: 150 }} autoFocus onClick={createHoliday}>
                                        Submit
                                    </Button>
                                </DialogActions>
                        }
                    </BootstrapDialog>
                </PageShell>

            )}
        </>
    )
}

export default Holidays