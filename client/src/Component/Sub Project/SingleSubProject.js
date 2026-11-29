
import React, { useEffect, useState } from 'react'
import { styled } from '@mui/material/styles';

import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Collapse from '@mui/material/Collapse';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { red } from '@mui/material/colors';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ShareIcon from '@mui/icons-material/Share';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Box, Divider, Stack, Paper, AvatarGroup, Tooltip, DialogActions, Button, DialogTitle, Dialog, Menu, MenuItem, LinearProgress } from '@mui/material';
import { deleteProjectApi, getAllProject } from '../../api/projectApi';
import { useNavigate } from 'react-router-dom';
import { profileImg } from '../functions/commonFunc';
import PropTypes from 'prop-types';
import userRole from '../Hook/userHook';
import Cookies from 'js-cookie';
import { toast } from "react-toastify";


const ExpandMore = styled((props) => {
  const { expand, ...other } = props;
  return <IconButton {...other} />;
})(({ theme, expand }) => ({
  transform: !expand ? 'rotate(0deg)' : 'rotate(180deg)',
  marginLeft: 'auto',
  transition: theme.transitions.create('transform', {
    duration: theme.transitions.duration.shortest,
  }),
}));

const StyledCardHeader = styled(CardHeader)(({ theme }) => ({
  ".MuiCardHeader-title": {
    fontSize: "1.2rem"
  }
}));

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'center',
  // color: theme.palette.text.secondary,
  flexGrow: 1,
}));

// Modal Styling
const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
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
        </IconButton>
      ) : null}
    </DialogTitle>
  );
}

BootstrapDialogTitle.propTypes = {
  children: PropTypes.node,
  onClose: PropTypes.func.isRequired,
};

const SingleSubProject = ({ project, deleteHandler }) => {
  // console.log({project});

  const jwt = localStorage.getItem('_token');

  const navigate = useNavigate();
  const [expanded, setExpanded] = React.useState(false);
  const [modalOpen, setModalOpen] = useState(false)

  const [modals, setModals] = useState({
    editProjectModal: false,
    addMemberMoal: false
  })

  const [anchorEl, setAnchorEl] = useState(null);
  // const [modalOpen, setModalOpen] = useState(false)
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    // console.log(event);
    setAnchorEl(event.currentTarget);
  };
  
  const handleClose = () => {
    setAnchorEl(null);
  };

  // For Modal open
  const handleClickOpen = () => {
    setModalOpen(true);
  };
  // For Modal Close
  const handleClickClose = () => {
    setModalOpen(false);
  };

  const settings = ['Delete Project'];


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
      {settings.map((setting) => (
        <MenuItem key={setting} onClick={handleClose}>
          <Typography textAlign="center" onClick={handleClickOpen}>{setting}</Typography>
        </MenuItem>
      ))}
    </Menu>
  )

  // useEffect(()=> {
  //   getAllProject("", )
  // },[])

  // const deleteAProject = async()=> {
  //   try{
  //     const data = {projectId : project._id}
  //     const response = await deleteProjectApi(data, jwt);
  //     if(response.status === 200){
  //       console.log("delete", await response.json());
  //       navigate("/projects")
  //       toast.success("Project deleted successfully", {
  //         position: toast.POSITION.TOP_CENTER,
  //         autoClose: 1000,
  //         pauseOnHover: false,
  //     });
  //     }
  //     else{
  //       toast.warning("Something went wrong", {
  //         position: toast.POSITION.TOP_CENTER,
  //         autoClose: 2000,
  //         pauseOnHover: false,
  //     });
  //     }
  //   }catch(err){
  //     toast.warning("Something went wrong", {
  //       position: toast.POSITION.TOP_CENTER,
  //       autoClose: 2000,
  //       pauseOnHover: false,
  //   });
  //   }
  // } 
  // presentation-only: schedule progress derived from start/end dates
  const startT = new Date(project.projectStartTime).getTime();
  const endT = new Date(project.projectEndTime).getTime();
  const pct = endT > startT ? Math.max(0, Math.min(100, Math.round(((Date.now() - startT) / (endT - startT)) * 100))) : 0;
  const daysLeft = Math.ceil((endT - Date.now()) / 86400000);
  const state = Date.now() < startT ? { label: 'Upcoming', c: '#4338ca', bg: '#e0e7ff' }
    : daysLeft < 0 ? { label: 'Overdue', c: '#be123c', bg: '#ffe4e6' }
    : { label: 'Active', c: '#15803d', bg: '#dcfce7' };
  const people = (list, label) => (
    <Box>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: .6 }}>{label}</Typography>
      <AvatarGroup max={5} sx={{ justifyContent: 'flex-start', mt: .5, '& .MuiAvatar-root': { width: 30, height: 30, fontSize: 13 } }}>
        {(list || []).map((m, i) => (
          <Tooltip key={m._id || i} title={m.firstName}>
            <Avatar imgProps={{ crossOrigin: "false" }} alt={m?.firstName} src={profileImg(m?.imagePath)} />
          </Tooltip>
        ))}
      </AvatarGroup>
    </Box>
  );
  return (
    <>
      <Card elevation={0} sx={{
        height: '100%', display: 'flex', flexDirection: 'column', border: '1px solid #e8ebf3', borderRadius: 4, overflow: 'hidden',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 14px 32px rgba(79,70,229,.16)' },
      }}>
        <Box sx={{ height: 6, background: 'linear-gradient(90deg,#4f46e5,#7c3aed,#06b6d4)' }} />
        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
            <Box sx={{ minWidth: 0, cursor: 'pointer' }} onClick={() => { navigate(`${project.projectCode}`) }}>
              <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: 1 }}>{project.projectCode}</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.25, wordBreak: 'break-word', '&:hover': { color: 'primary.main' } }}>{project.projectName}</Typography>
            </Box>
            <Stack direction="row" alignItems="center" spacing={.5}>
              <Box sx={{ px: 1.2, py: .3, borderRadius: 5, fontSize: 12, fontWeight: 700, color: state.c, bgcolor: state.bg }}>{state.label}</Box>
              {userRole() === "Admin" && (
                <IconButton aria-label="settings" size="small" onClick={handleClick}><MoreVertIcon /></IconButton>
              )}
            </Stack>
          </Stack>
          {menu}

          <Typography variant="body2" color="text.secondary" sx={{ minHeight: 40 }}>
            {project?.projectDescription.slice(0, 80)}{project?.projectDescription?.length > 80 ? "..." : ""}
          </Typography>

          <Box>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: .5 }}>
              <Typography variant="caption" color="text.secondary">Timeline</Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>{pct}%</Typography>
            </Stack>
            <LinearProgress variant="determinate" value={pct} sx={{ height: 8, borderRadius: 5, bgcolor: '#eef0fb', '& .MuiLinearProgress-bar': { borderRadius: 5, background: state.label === 'Overdue' ? '#e11d48' : 'linear-gradient(90deg,#4f46e5,#7c3aed)' } }} />
            <Stack direction="row" justifyContent="space-between" sx={{ mt: .75 }}>
              <Typography variant="caption" color="text.secondary">{new Date(project.projectStartTime).toDateString()}</Typography>
              <Typography variant="caption" color="text.secondary">{new Date(project.projectEndTime).toDateString()}</Typography>
            </Stack>
          </Box>

          <Divider />
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 'auto' }}>
            {people(project?.projectSuperVisorDetails, 'Supervisor')}
            {people(project?.projectLeadDetails, 'Lead')}
            {people(project?.projectMembersList, 'Members')}
          </Box>
        </Box>
      </Card>

      <BootstrapDialog
        onClose={handleClickClose}
        aria-labelledby="customized-dialog-title"
        open={modalOpen}
        PaperProps={{ sx: { width: { xs: '92%', sm: 440 }, p: 2, display: "flex", alignItems: "center" } }}
      >
        <BootstrapDialogTitle id="customized-dialog-title" className="text-center" onClose={handleClickClose}>
          Are you sure want to Delete {project.projectName} project
        </BootstrapDialogTitle>
        <DialogActions sx={{ display: "flex", justifyContent: "center", marginTop: "10px", gap: 1 }}>
          <Button variant="contained" color='error' sx={{ borderRadius: "50px", width: 130 }} autoFocus onClick={() => {
           deleteHandler(project._id, project.projectCode)
            setModalOpen(false);
          }}>
            Yes
          </Button>
          <Button variant="contained" sx={{ borderRadius: "50px", width: 130 }} autoFocus onClick={handleClickClose}>
            No
          </Button>
        </DialogActions>
      </BootstrapDialog>
    </>
  );
}

export default SingleSubProject