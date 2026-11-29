import React, { useEffect, useLayoutEffect, useState } from 'react'
import { styled } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import InfoIcon from '@mui/icons-material/Info';

import Loading from '../Hook/Loading/Loading';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { toast } from 'react-toastify';

import FileDownloadIcon from '@mui/icons-material/FileDownload';



import Cookies from 'js-cookie';
import { Avatar, Chip, Stack, TextField, InputAdornment, Tooltip } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { PageShell, PageHeader, StatCard, CardGrid, Panel, EmptyState, useIsMobile } from '../shared/ui';
import dayjs from 'dayjs';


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
    // '&:nth-of-type(odd)': {
    //     backgroundColor: theme.palette.action.hover,
    // },
    // hide last border
    '&:last-child td, &:last-child th': {
        border: 0,
    },
}));

const Attendancesheet = () => {
    const jwt = localStorage.getItem('_token')
    const date = new Date()
    // const year = date.getFullYear()
    // const month = date.getMonth() + 1
    const [month, setMonth] = useState(date.getMonth() + 1)
    const [year, setYear] = useState(date.getFullYear())
    const [searchingDate, setSearchinDate] = useState('')
    const [attendanceData, setAttendanceData] = useState('')
    const [loading, setLoading] = useState(false)
    const [empName, setEmpName] = useState("")
    const [allData, setAllData] = useState([])
    const isMobile = useIsMobile()

    // Finding total number of days in this current Month
    function daysInMonth(month, year) {
        const totalDay = new Date(year, month, 0).getDate();
        return Array.from({ length: (totalDay - 1) / 1 + 1 },
            (value, index) => 1 + index * 1)
    }

    // console.log("Attendence Data", attendanceData);

    const getAttendanceSheet = async () => {
        setLoading(true)
        const res = await fetch(`${process.env.REACT_APP_URL}/attendence/alluseratendance`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + jwt
            },
            body: JSON.stringify({ searchingDate }),
        })

        const data = await res.json()
        // console.log("attendence date", data);
        if (res.status === 200) {
            setAttendanceData(data)
            setAllData(data)
            setLoading(false)
        }
        else {
            toast.warning(data.message, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
            setLoading(false)
        }
    }


    const isCheckLateTime = (date) => {
        const givenDate = new Date(date);

        // Create a new date object with the desired time (8:30 AM)
        const targetTime = new Date();
        targetTime.setHours(8);
        targetTime.setMinutes(30);
        targetTime.setSeconds(0);
        targetTime.setMilliseconds(0);

        // Compare the hours and minutes of the given date with the target time
        if (givenDate.getHours() > targetTime.getHours() || (givenDate.getHours() === targetTime.getHours() && givenDate.getMinutes() > targetTime.getMinutes())) {
            return true
        } else {
            return false
        }
    }
    // Convert Date
    function formatAMPM(date) {
        var hours = date.getHours();
        var minutes = date.getMinutes();
        var ampm = hours >= 12 ? 'pm' : 'am';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        minutes = minutes < 10 ? '0' + minutes : minutes;
        var strTime = hours + ':' + minutes + ' ' + ampm;
        return strTime;
    }

    function filterAttendenceData(text) {
        if (text.length <= 0) {
            setAttendanceData(allData)
            return;
        }
        let re = new RegExp(`${text}`, "i")
        const filterData = allData?.filter((d, i) => re.test(d?.user));
        // console.log(filterData);
        setAttendanceData(filterData)
    }

    const generateExcelData = (data) => {
        // console.log({data});
        const monthHeader = ['Month', date.toLocaleString('default', {
            month: 'long'
        })]
        const header = data.length < 1 ? [] : ["User", ...data[0].attendance.map((day) => `Day ${day.day}/ ${getWeekdayName(new Date(`${year}/${month}/${day.day}`))}`)];
        const rows = data.map((user) => {
            const userRow = [user.user];
            user.attendance.forEach((day) => {
                if (day.present) {
                    const aIdString = day.aId.length > 0 ? day.aId.join("<br>") : "";
                    const checkInTime = (day.modifiedCheckIn === "" || day.modifiedCheckIn === "Unspecified") ? formatAMPM(new Date(day.checkIn)) : formatAMPM(new Date(day.modifiedCheckIn))
                    userRow.push(`Present<br>${aIdString}<br>${checkInTime}`);
                } else {
                    userRow.push("Absent");
                }
            });
            return userRow;
        });
        // console.log("rows", rows);
        return [header, ...rows];
    }

    const getWeekdayName = (date) => {
        const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        return weekdays[date.getDay()];
    };

    const handleDownload = () => {
        const data = generateExcelData(attendanceData);

        let worksheet = "<table>";
        worksheet += "<tr>"
        worksheet += `<td>Month</td>`;
        worksheet += `<td>${searchingDate ? searchingDate.toLocaleString('default', {
            month: 'long'
        }) : new Date().toLocaleString('default', {
            month: 'long'
        })}</td>`;
        worksheet += "</tr>";
        data.forEach((row) => {
            worksheet += "<tr>";
            row.forEach((cell) => {
                worksheet += `<td>${cell}</td>`;
            });
            worksheet += "</tr>";
        });
        worksheet += "</table>";

        const excelData =
            "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8," +
            encodeURIComponent(
                `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
               <head>
                   <!--[if gte mso 9]>
                   <xml>
                       <x:ExcelWorkbook>
                           <x:ExcelWorksheets>
                               <x:ExcelWorksheet>
                                   <x:Name>Attendance</x:Name>
                                   <x:WorksheetOptions>
                                       <x:DisplayGridlines/>
                                   </x:WorksheetOptions>
                               </x:ExcelWorksheet>
                           </x:ExcelWorksheets>
                       </x:ExcelWorkbook>
                   </xml>
                   <![endif]-->
               </head>
               <body>
                   ${worksheet}
               </body>
           </html>`
            );

        const anchor = document.createElement("a");
        anchor.href = excelData;
        anchor.download = `attendance_${year}_${month}.xlsx`;
        anchor.click();
    };


    useLayoutEffect(() => {
        getAttendanceSheet()
    }, [])

    // ---- presentation helpers (view only) ----
    const statusColor = (aStatus) => {
        switch (aStatus) {
            case 'HD': return 'orange'
            case 'WOH': return 'blue'
            case 'WFH': return '#ff1105b8'
            default: return 'black'
        }
    }
    const checkInOf = (val) => val?.modifiedCheckIn !== 'Unspecified' ? val?.modifiedCheckIn : val?.checkIn
    const rows = Array.isArray(attendanceData) ? attendanceData : []
    const presentDays = rows.reduce((a, r) => a + (r?.attendance || []).filter(d => d.present).length, 0)
    const absentDays = rows.reduce((a, r) => a + (r?.attendance || []).filter(d => !d.present).length, 0)
    const lateCount = rows.reduce((a, r) => a + (r?.attendance || []).filter(d => d.present && d.checkIn && isCheckLateTime(checkInOf(d))).length, 0)
    const initials = (n = '') => n.split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
    const monthLabel = new Date(year, month - 1, 1).toLocaleString('default', { month: 'long', year: 'numeric' })

    // One day's cell content: icon + status tags + late marker (same logic as before)
    const DayMark = ({ val }) => val.present === true ? (
        <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}>
            <CheckIcon sx={{ color: '#16a34a', fontSize: 20 }} />
            {val?.aId && val.aId.map((aStatus, i) => (
                <span key={i} style={{ color: statusColor(aStatus), fontSize: 10, fontWeight: 700 }}>{aStatus}</span>
            ))}
            {val?.checkIn && isCheckLateTime(checkInOf(val)) ? <InfoIcon sx={{ fontSize: 16, color: '#f59e0b' }} titleAccess={formatAMPM(new Date(checkInOf(val)))} /> : ""}
        </Box>
    ) : <CloseIcon sx={{ color: '#e11d48', fontSize: 20, opacity: .6 }} />

    return (
        <>
            {
                loading ? <> <Loading /> </> :
                    <PageShell>
                        <PageHeader
                            icon={<EventAvailableIcon />}
                            title="Attendance"
                            subtitle={`Monthly attendance sheet · ${monthLabel}`}
                            actions={<Button variant="contained" startIcon={<FileDownloadIcon />} onClick={handleDownload}>Download</Button>}
                        />

                        <CardGrid sx={{ mb: 3 }}>
                            <StatCard icon={<PeopleAltIcon />} label="Employees" value={rows.length} color="#4f46e5" />
                            <StatCard icon={<EventAvailableIcon />} label="Present days" value={presentDays} color="#16a34a" />
                            <StatCard icon={<EventBusyIcon />} label="Absent days" value={absentDays} color="#e11d48" />
                            <StatCard icon={<AccessTimeIcon />} label="Late check-ins" value={lateCount} color="#f59e0b" />
                        </CardGrid>

                        <Panel title="Filters">
                            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr auto' }, alignItems: 'center' }}>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DatePicker sx={{ width: '100%' }} label={'Select Month'}
                                        value={dayjs(searchingDate)}
                                        slotProps={{ textField: { error: false, fullWidth: true } }}
                                        placeHolder='MM YYYY'
                                        views={['year', 'month']} onChange={(e) => {

                                            if (e?.['$d']) {

                                                if (e.$y === year && e.$M + 1 === month) {
                                                    setSearchinDate('')
                                                } else {
                                                    setSearchinDate(e.$d)
                                                    setMonth(e.$M + 1)
                                                    setYear(e.$y)
                                                }
                                            }
                                        }} />
                                </LocalizationProvider>
                                <TextField id="outlined-search" label="Employee Name" value={empName} type="search" fullWidth
                                    InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
                                    onChange={(e) => {
                                        setEmpName(e.target.value)
                                        filterAttendenceData(e.target.value)
                                    }
                                    }
                                    name='empName' />
                                <Button variant="contained" size="large" startIcon={<SearchIcon />} sx={{ height: 56, px: 4 }} onClick={getAttendanceSheet}>Search</Button>
                            </Box>
                        </Panel>

                        <Stack direction="row" spacing={2} sx={{ mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                            <Chip size="small" icon={<CheckIcon style={{ color: '#16a34a' }} />} label="Present" />
                            <Chip size="small" icon={<CloseIcon style={{ color: '#e11d48' }} />} label="Absent" />
                            <Chip size="small" icon={<InfoIcon style={{ color: '#f59e0b' }} />} label="Late (hover for time)" />
                            <Chip size="small" label="HD half day · WOH · WFH · WAO" />
                        </Stack>

                        {rows.length === 0 ? <Panel><EmptyState title="No attendance records" hint="Try another month or clear the name filter." /></Panel> :
                        isMobile ? (
                            <Stack spacing={2}>
                                {rows.map((row) => {
                                    const present = (row?.attendance || []).filter(d => d.present).length
                                    return (
                                        <Panel key={row.user} sx={{ mb: 0 }}>
                                            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                                                <Avatar sx={{ bgcolor: 'primary.main' }}>{initials(row.user)}</Avatar>
                                                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                                    <Typography sx={{ fontWeight: 700 }} noWrap>{row.user}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{present} present · {(row?.attendance || []).length - present} absent</Typography>
                                                </Box>
                                            </Stack>
                                            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: .75 }}>
                                                {row?.attendance.map((val, i) => (
                                                    <Box key={i} sx={{ textAlign: 'center', py: .5, borderRadius: 1.5, bgcolor: val.present ? '#f0fdf4' : '#fff1f2', minHeight: 44 }}>
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: 10 }}>{val.day}</Typography>
                                                        <DayMark val={val} />
                                                    </Box>
                                                ))}
                                            </Box>
                                        </Panel>
                                    )
                                })}
                            </Stack>
                        ) : (
                            <TableContainer elevation={0} component={Paper} sx={{ maxHeight: '75vh', border: '1px solid #e8ebf3' }}>
                                <Table stickyHeader size="small" sx={{ minWidth: 900 }} aria-label="attendance table">
                                    <TableHead>
                                        <TableRow>
                                            <StyledTableCell sx={{ fontWeight: "bold", position: 'sticky', left: 0, zIndex: 3, background: '#eef0fb', minWidth: 200 }}>Employee</StyledTableCell>
                                            {
                                                daysInMonth(month, year).map(val => {
                                                    return (
                                                        <StyledTableCell key={val} align="center" sx={{ fontWeight: "bold", background: '#eef0fb', px: 1 }}>{val}</StyledTableCell>
                                                    )

                                                })
                                            }
                                        </TableRow>
                                    </TableHead>
                                    <TableBody >
                                        {
                                            rows.map((row, ind) => (
                                                <StyledTableRow hover key={row.user}>
                                                    <StyledTableCell component="th" scope="row"
                                                        sx={{ position: "sticky", left: 0, zIndex: 1, background: "#fff", borderRight: '1px solid #eef0f6' }}>
                                                        <Stack direction="row" spacing={1.25} alignItems="center">
                                                            <Avatar sx={{ width: 30, height: 30, fontSize: 13, bgcolor: 'primary.main' }}>{initials(row.user)}</Avatar>
                                                            <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{row.user}</Typography>
                                                        </Stack>
                                                    </StyledTableCell>
                                                    {
                                                        row?.attendance.map((val, i) => (
                                                            <StyledTableCell key={i} align="center" sx={{ px: .5, bgcolor: val.present ? 'rgba(22,163,74,.05)' : 'rgba(225,29,72,.04)' }}>
                                                                <DayMark val={val} />
                                                            </StyledTableCell>
                                                        ))
                                                    }
                                                </StyledTableRow>
                                            ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </PageShell>
            }
        </>

    )
}

export default Attendancesheet
