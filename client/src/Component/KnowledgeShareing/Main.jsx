import React, { useEffect, useState } from 'react'
import axois from "axios"
import TextEditorLayout from './TextEditorLayout'
import {  Backdrop, Box, Button, Chip, FormControl, IconButton, InputAdornment, InputLabel, Menu, MenuItem, Select, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material'
import SchoolIcon from '@mui/icons-material/School';
import SearchIcon from '@mui/icons-material/Search';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import OndemandVideoIcon from '@mui/icons-material/OndemandVideo';
import ArticleIcon from '@mui/icons-material/Article';
import { PageShell, PageHeader, Panel } from '../shared/ui';
import './style.css';
import { BigPlayButton, Player } from 'video-react';
import "video-react/dist/video-react.css"; // import css
import Gallery from './Gallery';
import { styled, alpha } from '@mui/material/styles';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { getAllCategory, getAllKnowledge } from '../../api/knowledgeShareApi';
import Cookies from 'js-cookie';
import { toast } from 'react-toastify';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import MailIcon from '@mui/icons-material/Mail';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Link } from 'react-router-dom';
const KNOWLEDGECATEGORY = ['general', 'Course' ,'management']
const StyledMenu = styled((props) => (
  <Menu
    elevation={0}
    anchorOrigin={{
      vertical: 'bottom',
      horizontal: 'right',
    }}
    transformOrigin={{
      vertical: 'top',
      horizontal: 'right',
    }}
    {...props}
  />
))(({ theme }) => ({
  '& .MuiPaper-root': {
    borderRadius: 6,
    marginTop: theme.spacing(1),
    minWidth: 180,
    color:
      theme.palette.mode === 'light' ? 'rgb(55, 65, 81)' : theme.palette.grey[300],
    boxShadow:
      'rgb(255, 255, 255) 0px 0px 0px 0px, rgba(0, 0, 0, 0.05) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.05) 0px 4px 6px -2px',
    '& .MuiMenu-list': {
      padding: '4px 0',
    },
    '& .MuiMenuItem-root': {
      '& .MuiSvgIcon-root': {
        fontSize: 18,
        color: theme.palette.text.secondary,
        marginRight: theme.spacing(1.5),
      },
      '&:active': {
        backgroundColor: alpha(
          theme.palette.primary.main,
          theme.palette.action.selectedOpacity,
        ),
      },
    },
  },
}));
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};


const Main = () => {
  const [selectedFilters, setSelectedFilters] = useState({});
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleChange = (event, type) => {
    if(type === "knowledgeType"){
      setKnowledgeType(event.target.value)
    }else if(type === 'blog'){
      setBlogType(event.target.value);
    }
    else if( type === "category"){

    }
  };



  const [personName, setPersonName] = React.useState([]);
  const jwt = localStorage.getItem('_token');
  const  [allBlog, setAllBlog] = useState([]);
  const [currentAllBlog, setCurrentAllBlog] = useState([]);
  const [orderBy, setOrderBy] = useState("");
  const [blogType, setBlogType] = useState("video")
  const [knowledgeType, setKnowledgeType] = useState("general");
  const [allCategory, setAllCategory] = useState([])
  const [openD,setOpenD] = useState(false)
  const [category, setCategory] = useState("");
  const [order, setOrder] = useState(1);
  useEffect(()=> {
    fetchingAllData();
  },[blogType, knowledgeType])


  useEffect(()=> {
    fetchingAllCategory();
  },[])
  
  /**
   *  this function fetch all data and filter data from backend
   */
  const fetchingAllData = async () => {
    const requestParam = {
      filter: {
      knowledgeType:blogType,
      knowledgeCategory:knowledgeType
      
          },
      page: 1,
      limit: 10
      }
      // console.log(requestParam);
      try{
        const request = await getAllKnowledge(requestParam, jwt);
        if(request.status === 200){
          const response = request.data.result;
          setCurrentAllBlog(response);
          setAllBlog(response)
        }else if(request.status === 400){
          // console.log(request.data);
          throw new Error("Invalid request")

        }
        else if(request.status === 403){
          throw new Error("Access denied")
          
        }
        else{
          throw new Error("Network error")
        }
      }catch(err){
        console.log(err);
        toast.warning(err.message? err.message: "Something went wrong", { position: toast.POSITION.TOP_RIGHT, autoClose: 2000, pauseOnHover: false })

      }
    
  }
  /**
   * this function fetch the category list
   */
  const fetchingAllCategory = async() => {
    try{
      const request = await getAllCategory(jwt);
      if(request.status === 200){
        setAllCategory(request.data.result);
      }

    }catch(err){

    }
  }

  const toggleDrawer = (newOpen) => () => {
    setOpenD(newOpen);
  };

  const [search, setSearch] = useState("");
  const visibleBlog = (allBlog || []).filter(v => !search.trim() || (v.title || "").toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <PageShell>
      <PageHeader
        icon={<SchoolIcon />}
        title="Knowledge Sharing"
        subtitle="Learn from videos and blogs shared across the team"
        actions={
          <Button component={Link} to={'/knowledge_shareing/controller'} variant="contained" startIcon={<AddCircleOutlineIcon />}>
            Admin Controller
          </Button>
        }
      />

      <Panel sx={{ mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
          />

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
            {/* video / blog switch (same state as before) */}
            <ToggleButtonGroup
              exclusive
              size="small"
              color="primary"
              value={blogType}
              onChange={(e, val) => { if (val) handleChange({ target: { value: val } }, 'blog') }}
            >
              <ToggleButton value="video" sx={{ px: 2.5, gap: 1 }}><OndemandVideoIcon fontSize="small" /> Video</ToggleButton>
              <ToggleButton value="blog" sx={{ px: 2.5, gap: 1 }}><ArticleIcon fontSize="small" /> Blog</ToggleButton>
            </ToggleButtonGroup>

            {/* knowledge type chips (same state as before) */}
            <div className="ks-chips">
              {[['general', 'General'], ['management', 'Management'], ['course', 'Course']].map(([val, label]) => (
                <Chip
                  key={val}
                  label={label}
                  clickable
                  color={knowledgeType === val ? 'primary' : 'default'}
                  variant={knowledgeType === val ? 'filled' : 'outlined'}
                  onClick={() => handleChange({ target: { value: val } }, 'knowledgeType')}
                />
              ))}
            </div>

            {/* category filter + order toggle (unchanged wiring) */}
            <Box sx={{ display: 'flex', alignItems: 'center', width: { xs: '100%', sm: 'auto' } }}>
              <FormControl size="small" sx={{ minWidth: { xs: 0, sm: 200 }, flex: { xs: 1, sm: 'none' } }}>
                <InputLabel id="ks-category-label">Category</InputLabel>
                <Select
                  labelId="ks-category-label"
                  id="ks-category"
                  value={knowledgeType}
                  label="Category"
                  onChange={(e) => handleChange(e, 'knowledgeType')}
                >
                  <MenuItem value={"general"}>Science</MenuItem>
                  <MenuItem value={"management"}>AI</MenuItem>
                  <MenuItem value={"course"}>Machine Learning</MenuItem>
                </Select>
              </FormControl>
              <IconButton onClick={() => { if (order === 1) { setOrder(0) } else setOrder(1) }}>
                {order === 1 ? <ExpandMoreIcon /> : <ExpandLessIcon />}
              </IconButton>
            </Box>
          </Box>
        </Stack>
      </Panel>

      <Gallery allBlog={visibleBlog} />
    </PageShell>
  )
}

export default Main;
