import React, { useEffect, useState } from 'react'
// Importing from MUI
import { styled } from '@mui/material/styles';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import AddIcon from '@mui/icons-material/Add';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CloseIcon from '@mui/icons-material/Close';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Grid from '@mui/material/Grid';
import { toast } from 'react-toastify';
import Skeleton from '@mui/material/Skeleton';
import Cookies from 'js-cookie';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import userRole from './Hook/userHook';
import { Link, useNavigate } from 'react-router-dom';
import { Tooltip, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, ToggleButton, ToggleButtonGroup } from '@mui/material';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import GroupsIcon from '@mui/icons-material/Groups';
import SearchIcon from '@mui/icons-material/Search';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewListIcon from '@mui/icons-material/ViewList';
import { PageShell, PageHeader, StatCard, CardGrid, Panel, EmptyState, StatusChip, useIsMobile } from './shared/ui';
import { profileImg } from './functions/commonFunc';


// Modal Styling
const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(3),
    overflowY: 'revert',
    marginTop: '20px'
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
    overflowY: 'revert',
    marginTop: '20px'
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


const AllEmployees = () => {
  const jwt = localStorage.getItem('_token')

  const [loading, setLoading] = useState(false)
  const [openModal, setOpenModal] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [department, setDepartment] = useState([])
  const [designation, setDesignation] = useState([])
  const [role, setRole] = useState([])
  const [selectedDate, setSelectedDate] = useState(null)
  const [allUser, setAllUser] = useState([]);
  const [punchedInToday, setPunchedInToday] = useState({})
  const [user, setUser] = useState({
    firstName: "", lastName: "", email: "", password: "", designation: "", role: "", department: "", empId: "", joiningDate: ""
  })
  const [filterInfo, setFilterInfo] = useState({
    empName: "", userId: "", desgId: ""
  })
  const [menuItemUserId, setMenuItemUserId] = useState('')
  const navigate = useNavigate()

  let name
  let value

  const setUserInfo = (e) => {
    name = e.target.name
    value = e.target.value
    // console.log("Name: ",name,"value: ",value);
    setUser({ ...user, [name]: value })
  }

  let filterName
  let filterValue

  const setFilteredInputValue = (e) => {
    filterName = e.target.name
    filterValue = e.target.value
    setFilterInfo({ ...filterInfo, [filterName]: filterValue })
  }

  // console.log(user);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  // For Modal open
  const handleModalOpen = () => {
    setOpenModal(true);
  };

  // For Modal Close
  const handleModalClose = () => {
    setOpenModal(false);
  };
  const settings = ['View Profile'];

  const getAllDepartment = async () => {
    const res = await fetch(`${process.env.REACT_APP_URL}/depts/all`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + jwt
      },
    })
    const data = await res.json()
    if (res.status === 200) {
      setDepartment(data.roles)
    } else {
      toast.warning(data, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
    }

  }

  const getAllDesignations = async () => {
    const res = await fetch(`${process.env.REACT_APP_URL}/designations/all`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + jwt
      },
    })
    const data = await res.json()
    // console.log("Designations", data);
    if (res.status === 200) {
      setDesignation(data.roles)
    } else {
      toast.warning(data, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
    }

  }
  const getAllRoles = async () => {
    const res = await fetch(`${process.env.REACT_APP_URL}/roles/all`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + jwt
      },
    })
    const data = await res.json()
    if (res.status === 200) {
      setRole(data.roles)
    } else {
      toast.warning(data, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
    }

  }

  const getAllUser = async () => {
    setLoading(true)
    const res = await fetch(`${process.env.REACT_APP_URL}/users/getalluser`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + jwt
      },
    })
    const data = await res.json()
    // console.log("All User", data);
    if (res.status === 200) {
      setAllUser(data)
      setLoading(false)
    } else {
      setLoading(false)
      toast.warning(data, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
    }

  }
  const deleteUser = async (menuItemUserId) => {
    setLoading(true)
    const res = await fetch(`${process.env.REACT_APP_URL}/users/deleteuser`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + jwt
      },
      body: JSON.stringify({
        userid: menuItemUserId
      })
    })
    const data = await res.json()
    // console.log("All User", data);
    if (res.status === 200) {
      getAllUser()
      toast.success(data.message, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
    } else {
      setLoading(false)
      toast.warning(data.message, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
    }

  }

  // Check if there is any null or empty string in create employee field 
  function isEmptyObject(o) {
    return Object.keys(o).some(function (x) {
      return o[x] === '' || o[x] === null;
    });
  }

  const createEmployee = async () => {
    if (isEmptyObject(user)) return toast.warning('Fill All the fields', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })

    const res = await fetch(`${process.env.REACT_APP_URL}/users/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + jwt
      },
      body: JSON.stringify(user),
      credentials: 'include',
      // withCredentials: true
    })

    const data = await res.json()
    if (res.status === 200) {
      toast.success('Employee Created Successfully', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
      setUser({
        firstName: "", lastName: "", email: "", password: "", designation: "", role: "", department: "", empId: "", joiningDate: ""
      })
      setSelectedDate(null)
      setOpenModal(false)
      getAllUser()
    } else {
      toast.warning(data, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
      // setUser({
      //   firstName: "", lastName: "", email: "", password: "", designation: "", role: "", department: "", empId: "", joiningDate: ""
      // })
      setSelectedDate(null)
      // setOpenModal(false)
    }
  }


  const filterUser = async () => {
    if (filterInfo.desgId === 'All') {
      getAllUser()
    } else {
      setLoading(true)
      const res = await fetch(`${process.env.REACT_APP_URL}/users/searchuser`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + jwt
        },
        body: JSON.stringify(filterInfo),
        credentials: 'include',
      })

      const data = await res.json()
      // console.log(data);
      if (res.status === 200) {
        setFilterInfo({
          desgId: "", empName: "", userId: ""
        })
        setAllUser(data)
        setLoading(false)
      } else if (res.status === 400) {
        setLoading(false)
        toast.warning('Invalid Input Value', { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
      } else {
        setLoading(false)
        toast.warning(data.message, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
      }
    }
  }

  const todaysPunchInUsers = async () => {
    const res = await fetch(`${process.env.REACT_APP_URL}/attendence/todayspunch`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + jwt
      },
    })
    
    const data = await res.json()
    // console.log("today", data);
    if (res.status === 200) {
      setPunchedInToday(data?.data)
      setLoading(false)
    } else {
      setLoading(false)
      toast.warning(data, { position: toast.POSITION.TOP_CENTER, autoClose: 2000, pauseOnHover: false })
    }
  }

  for (let p in punchedInToday) {
    // console.log(typeof p);
  }

  useEffect(() => {
    getAllUser()
    getAllDepartment()
    getAllDesignations()
    getAllRoles()
    todaysPunchInUsers()
  }, [])

  const statusOf = (id) => punchedInToday?.[id]?.checkInTime ? (punchedInToday?.[id]?.checkOutTime ? 'away' : 'online') : 'absent'
  const statusMeta = {
    online: { label: 'Online', tone: 'success', color: '#16a34a' },
    away: { label: 'Away', tone: 'default', color: '#94a3b8' },
    absent: { label: 'Not Present', tone: 'warning', color: '#f59e0b' },
  }
  const onlineCount = allUser.filter(u => statusOf(u?._id?.toString()) === 'online').length
  const awayCount = allUser.filter(u => statusOf(u?._id?.toString()) === 'away').length
  const absentCount = allUser.length - onlineCount - awayCount
  const isMobile = useIsMobile()
  const [viewMode, setViewMode] = useState('cards')
  const showTable = viewMode === 'table' && !isMobile

  const openMenu = (e, id) => { handleClick(e); setMenuItemUserId(id) }

  return (

    <>
      <PageShell>
        <PageHeader
          icon={<PeopleAltIcon />}
          title="Employee Directory"
          subtitle={`${allUser.length} people in your organisation`}
          actions={userRole() === 'Admin' && <Button variant="contained" startIcon={<AddIcon />} onClick={handleModalOpen}>Add Employee</Button>}
        />

        <CardGrid cols={4} sx={{ mb: 3 }}>
          <StatCard icon={<GroupsIcon />} label="Total employees" value={allUser.length} />
          <StatCard icon={<FiberManualRecordIcon />} label="Online now" value={onlineCount} color="#16a34a" />
          <StatCard icon={<FiberManualRecordIcon />} label="Checked out" value={awayCount} color="#64748b" />
          <StatCard icon={<FiberManualRecordIcon />} label="Not present" value={absentCount} color="#f59e0b" />
        </CardGrid>

        <Panel sx={{ mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField id="outlined-search" label="Employee ID" type="search" size="small" sx={{ width: '100%' }} name='userId' value={filterInfo.userId} onChange={(e) => { setFilteredInputValue(e) }} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField id="outlined-search" label="Employee Name" type="search" size="small" sx={{ width: '100%' }} name='empName' value={filterInfo.empName} onChange={(e) => { setFilteredInputValue(e) }} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl size="small" sx={{ width: '100%' }}>
                <InputLabel id="demo-simple-select-label">Designation *</InputLabel>
                <Select
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  name='desgId'
                  value={filterInfo.desgId}
                  label="Select leave type"
                  onChange={(e) => { setFilteredInputValue(e) }}
                >
                  <MenuItem value="All">All</MenuItem>
                  {
                    designation && designation.map((des) => {
                      return (
                        <MenuItem key={des._id} value={des._id}>{des.name}</MenuItem>
                      )
                    })
                  }
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', gap: 1 }}>
              <Button variant="contained" startIcon={<SearchIcon />} sx={{ flex: 1 }} onClick={filterUser}>Search</Button>
              {!isMobile && (
                <ToggleButtonGroup size="small" exclusive value={viewMode} onChange={(e, v) => v && setViewMode(v)}>
                  <ToggleButton value="cards" aria-label="card view"><ViewModuleIcon fontSize="small" /></ToggleButton>
                  <ToggleButton value="table" aria-label="table view"><ViewListIcon fontSize="small" /></ToggleButton>
                </ToggleButtonGroup>
              )}
            </Grid>
          </Grid>
        </Panel>

        {/* Single actions menu shared by all cards/rows */}
        <Menu
          id="menu-appbar"
          anchorEl={anchorEl}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          keepMounted
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          open={Boolean(anchorEl)}
          onClose={handleClose}
        >
          <MenuItem onClick={() => {
            handleClose()
            navigate(`/profile/${menuItemUserId}`)
          }}>
            <Typography textAlign="center" >View profile</Typography>
          </MenuItem>
          {userRole() === 'Admin' && <MenuItem onClick={() => {
            handleClose()
            deleteUser(menuItemUserId)
          }}>
            <Typography textAlign="center" sx={{ color: 'error.main' }}>Delete profile</Typography>
          </MenuItem>}
        </Menu>

        {/* All Employee List */}
        {
          loading ? (
            <Grid container spacing={3}>
              {[0, 1, 2, 3].map((val) => (
                <Grid item xs={12} sm={6} lg={3} key={val}>
                  <Skeleton variant="rounded" width={'100%'} height={260} />
                </Grid>
              ))}
            </Grid>
          ) : allUser.length === 0 ? (
            <Panel><EmptyState title="No employees found" hint="Try changing the search filters." /></Panel>
          ) : showTable ? (
            <Panel noPad>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Employee</TableCell>
                      <TableCell>ID</TableCell>
                      <TableCell>Designation</TableCell>
                      <TableCell>Department</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allUser.map((val) => {
                      const id = val?._id.toString()
                      const st = statusMeta[statusOf(id)]
                      return (
                        <TableRow key={id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Avatar imgProps={{ crossOrigin: "false" }} alt='Employee' src={profileImg(val?.imagePath)} />
                              <Link to={`/profile/${id}`} style={{ fontWeight: 600, color: 'inherit', textDecoration: 'none' }}>{val.firstName} {val.lastName}</Link>
                            </Box>
                          </TableCell>
                          <TableCell>{val?.empId}</TableCell>
                          <TableCell>{val?.designation?.name}</TableCell>
                          <TableCell>{val?.department?.name}</TableCell>
                          <TableCell>{val?.role?.alias || val?.role?.name}</TableCell>
                          <TableCell><StatusChip label={st.label} tone={st.tone} /></TableCell>
                          <TableCell align="right">
                            <IconButton aria-label="settings" onClick={(e) => openMenu(e, val._id)}><MoreVertIcon /></IconButton>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Panel>
          ) : (
            <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(3,1fr)', xl: 'repeat(4,1fr)' } }}>
              {
                allUser.map((val) => {
                  const id = val?._id.toString();
                  const st = statusMeta[statusOf(id)]
                  return (
                    <Card key={id} elevation={0} sx={{ border: '1px solid #e8ebf3', position: 'relative', overflow: 'hidden', '&:hover': { transform: 'translateY(-4px)' } }}>
                      <Box sx={{ height: 70, background: 'linear-gradient(120deg,#4f46e5,#7c3aed 60%,#06b6d4 130%)' }} />
                      <Tooltip title={st.label}>
                        <FiberManualRecordIcon titleAccess={st.label === 'Not Present' ? 'Not Present' : st.label.toLowerCase()} sx={{ position: 'absolute', top: 10, left: 10, fontSize: 18, color: st.color, filter: 'drop-shadow(0 0 3px #fff)' }} />
                      </Tooltip>
                      <IconButton aria-label="settings" sx={{ position: 'absolute', top: 4, right: 4, color: '#fff' }} onClick={(e) => openMenu(e, val._id)}>
                        <MoreVertIcon />
                      </IconButton>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', px: 2, pb: 2.5, mt: '-44px', textAlign: 'center' }}>
                        <Avatar imgProps={{ crossOrigin: "false" }} alt='Employee' src={profileImg(val?.imagePath)} sx={{ width: 88, height: 88, border: '4px solid #fff', boxShadow: '0 6px 16px rgba(30,41,59,.18)' }} />
                        <Typography sx={{ fontSize: '17px', fontWeight: 700, mt: 1 }} noWrap>{val.firstName} {val.lastName}</Typography>
                        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: '100%' }}>{val?.designation?.name}</Typography>
                        <Box sx={{ display: 'flex', gap: .75, flexWrap: 'wrap', justifyContent: 'center', mt: 1.5 }}>
                          {val?.department?.name && <Chip size="small" label={val.department.name} />}
                          {(val?.role?.alias || val?.role?.name) && <Chip size="small" color="primary" variant="outlined" label={val?.role?.alias || val?.role?.name} />}
                          <StatusChip label={st.label} tone={st.tone} />
                        </Box>
                        <Button size="small" variant="outlined" sx={{ mt: 2 }} onClick={() => navigate(`/profile/${id}`)}>View profile</Button>
                      </Box>
                    </Card>
                  )
                })
              }
            </Box>
        )}

                {/* Modal */}
        <BootstrapDialog
          onClose={handleModalClose}
          aria-labelledby="customized-dialog-title"
          open={openModal}
          fullWidth maxWidth="xs"

        >
          <BootstrapDialogTitle id="customized-dialog-title" className="text-center" onClose={handleModalClose} >
            Create Employee
          </BootstrapDialogTitle>
          <DialogContent sx={{
            display: "flex", justifyContent: "center", flexDirection: "column",
            overflowY: "auto"
          }}>
            {/* First Name */}
            <TextField id="outlined-search" label="First Name " name='firstName' value={user.firstName} type="search" sx={{ minWidth: 0, width: "100%", maxHeight: 345, margin: "0px 20px 10px 0px" }} onChange={(e) => { setUserInfo(e) }} required />
            {/* Last name */}
            <TextField id="outlined-search" label="Last Name *" name='lastName' value={user.lastName} type="search" sx={{ minWidth: 0, width: "100%", maxHeight: 345, margin: "0px 20px 10px 0px" }} onChange={(e) => { setUserInfo(e) }} />
            {/* Email */}
            <TextField id="outlined-search" label="Email *" name='email' value={user.email} type="search" sx={{ minWidth: 0, width: "100%", maxHeight: 345, margin: "0px 20px 10px 0px" }} onChange={(e) => { setUserInfo(e) }} />
            {/* Password */}
            <TextField id="outlined-search" label="Password *" name='password' value={user.password} type="text" sx={{ minWidth: 0, width: "100%", maxHeight: 345, margin: "0px 20px 10px 0px" }} onChange={(e) => { setUserInfo(e) }} />
            {/* Designation */}
            <Box sx={{ minWidth: 120 }}>

              <FormControl sx={{ minWidth: 0, width: "100%", maxHeight: 345, margin: "10px 0px 0px 0px" }}>
                <InputLabel id="demo-simple-select-label">Designation *</InputLabel>
                <Select
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  name='designation'
                  value={user.designation}
                  label="Select leave type"
                  onChange={(e) => {
                    setUserInfo(e)
                  }}
                >
                  {
                    designation && designation.map((des) => {
                      return (
                        <MenuItem value={des._id}>{des.name}</MenuItem>
                      )
                    })
                  }

                </Select>
              </FormControl>
            </Box>
            {/* Current Role */}
            <Box sx={{ minWidth: 120 }}>

              <FormControl sx={{ minWidth: 0, width: "100%", maxHeight: 345, margin: "10px 0px 0px 0px" }}>
                <InputLabel id="demo-simple-select-label">Current Role *</InputLabel>
                <Select
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  value={user.role}
                  name='role'
                  label="Select leave type"
                  // onChange={handleChange}
                  onChange={(e) => {
                    setUserInfo(e)
                  }}
                >
                  {
                    role && role.map((role) => {
                      return (
                        <MenuItem value={role._id}>{role.alias}</MenuItem>
                      )
                    })
                  }

                </Select>
              </FormControl>
            </Box>
            {/* Department */}
            <Box sx={{ minWidth: 120 }}>
              <FormControl sx={{ minWidth: 0, width: "100%", maxHeight: 345, margin: "10px 0px 0px 0px" }}>
                <InputLabel id="demo-simple-select-label">Department *</InputLabel>
                <Select
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  name='department'
                  label="Select leave type"
                  value={user.department}
                  onChange={(e) => {
                    setUserInfo(e)
                  }}
                >
                  {
                    department && department.map((dept) => {
                      return (
                        <MenuItem value={dept._id}>{dept.alias}</MenuItem>
                      )
                    })
                  }

                </Select>
              </FormControl>
            </Box>
            {/* Employee ID */}
            <TextField id="outlined-search" label="Employee Id *" name='empId' value={user.empId} type="text" sx={{ minWidth: 0, width: "100%", maxHeight: 345, margin: "10px 20px 0px 0px" }} onChange={(e) => {
              setUserInfo(e)
            }} />

            <LocalizationProvider dateAdapter={AdapterDayjs} >
              <DemoContainer components={['DatePicker']} >
                <DatePicker label="From *" value={selectedDate} sx={{ width: "100%", maxHeight: 345, }} onChange={(e, x) => {
                  // setUserInfo(e)
                  setUser({ ...user, joiningDate: e?.['$d'] ? e['$d'] : "" })
                  setSelectedDate(e)
                  // console.log("date Change", e?.['$d'] ? e['$d'] : "");
                }} />
              </DemoContainer>
            </LocalizationProvider>

          </DialogContent>
          <DialogActions sx={{ display: "flex", justifyContent: "center" }}>
            <Button variant="contained" sx={{ borderRadius: "50px", width: 150 }} autoFocus onClick={() => {
              createEmployee()
            }}>
              Create
            </Button>
          </DialogActions>
        </BootstrapDialog>

      </PageShell>
    </>
  )
}

export default AllEmployees