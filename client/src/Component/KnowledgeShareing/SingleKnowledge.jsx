import * as React from 'react';
import Box from '@mui/material/Box';
import VideoPlayer from './Player';
import { Avatar, Button, Chip, Divider, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { PageShell, Panel, EmptyState } from '../shared/ui';
import './style.css';
import { styled } from '@mui/material/styles';

import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate, useParams } from 'react-router-dom';
import { getSingleTaskApi } from '../../api/projectApi';
import userInfo from '../Hook/useUseInfo';
import Cookies from 'js-cookie';
import { deleteFileFromLocaFilesytem, deleteSingleKnowledgeApi, downloadFile, fileUpload, getSingleKnowledge, updateSingleKnowledgeShare } from '../../api/knowledgeShareApi';
import { FromPathTofileName, errorMessageToast, mappingFormatValue, successMessageToast, truncateWithEllipsis } from '../functions/commonFunc';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { AxiosError } from 'axios';
function SingleKnowledge() {
  let { id } = useParams();
  const navigate = useNavigate();
  // console.log(id);
  const jwt = localStorage.getItem('_token');
  const userData = userInfo();
  const [knowledge, setKnowledge] = React.useState({});
  const [othersFile, setOthersFile] = React.useState([]);
  const [mainVideoFilePath, setMainVideoFilePath] = React.useState("");
  



  const VisuallyHiddenInput = styled('input')({
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
  });
  /**
   * 
   * @param {String} videoUrlPath 
   * @returns 
   */

  const videoPathConverter = (videoUrlPath) => {
    if (videoUrlPath) {
      const pathSplitter = videoUrlPath?.split("/");
      const generatedPath = pathSplitter[pathSplitter.length - 2] + "/" + pathSplitter[pathSplitter.length - 1]
      return `${process.env.REACT_APP_VIDEOLOCATION}${generatedPath}`

    }
  }
  const getSingleUser = async () => {
    try {

      const response = await getSingleKnowledge(id, jwt);

      if (response.status === 200) {
        // console.log("respose", response.data.result);
        setKnowledge(response?.data?.result.knowledge)
        if (response?.data?.result?.allFiles.length) {
          setMainVideoFilePath(response?.data?.result?.allFiles.filter(v => v.priority === "primary")[0].link)
          setOthersFile(response?.data?.result?.allFiles?.filter(v=> v.priority !== "primary"));

        }
      }
      else {
        navigate(-1)
      }
    } catch (err) {
      console.log(err);
      navigate(-1)

    }
  }

  const deleteSingleKnowledge = async () => {
    try {

      const response = await deleteSingleKnowledgeApi(jwt, id);
      if (response.status === 200) {
        successMessageToast("Deleted Success fully");
        navigate("/knowledge_shareing")
      } else {
        errorMessageToast();

      }
    } catch (err) {
      errorMessageToast()
    }
  }

  React.useEffect(() => {
    getSingleUser();
  }, [id])
 

  const attachmentUpload =async (e)=> {
    try{
      const formData = new FormData();
            formData.append("timestamps", new Date().getTime().toString());
            formData.append("filetype", "others");
            formData.append("files", e.target.files[0]);

            const response = await fileUpload(jwt, formData);
            if (response.status === 200) {
                const req = await updateSingleKnowledgeShare(jwt, {
                  id: id,
                  command : "newAttachment",
                  newFilePath: response.data.result.filepath,
                  newFileType: response.data.result.fileType
                });
                if(req.status === 200){
                  successMessageToast("Uploaded successfully")
                  getSingleUser()
                }else{
                  errorMessageToast()
                }
            } else {
                // return response.data;
                errorMessageToast()

            }
    }catch(err){
      if(err instanceof AxiosError){
        errorMessageToast(err.response.data.message);
        return;
      }

      errorMessageToast()
    }
  }

  const attachmentDownload = async (id, name) => {
    try {
      const response = await downloadFile(jwt, id)

      if (response.status !== 200) {
        errorMessageToast()
      }

      const blob = response.data;
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', name);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.log(error);
    }
  }

  const attachmentDelete = async (id) => {
    try {
      const response = await deleteFileFromLocaFilesytem(jwt, {fileMetaId: id})
      if(response.status === 200){
        successMessageToast("Successfully delete", 500)
        getSingleUser()
      }else{
      errorMessageToast()

      }
    } catch (error) {
      errorMessageToast()
    }
  }
  
  const authors = knowledge?.author?.map(c => c.name).join(', ');
  const cats = knowledge?.categories?.map(c => c.name) || [];

  return (
    <PageShell>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/knowledge_shareing')} sx={{ mb: 1.5 }}>
        Back to library
      </Button>
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0,2fr) minmax(300px,1fr)' }, alignItems: 'start' }}>

        {/* main column: player + article */}
        <Box sx={{ minWidth: 0 }}>
          {knowledge?.knowledgeType === "video" ? <VideoPlayer videoPath={videoPathConverter(mainVideoFilePath)} /> : ""}
          <Panel sx={{ mt: knowledge?.knowledgeType === "video" ? 3 : 0 }}>
            <Stack direction="row" spacing={1} sx={{ mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
              <Chip size="small" color="primary" label={knowledge?.knowledgeType === "video" ? "Video" : "Blog"} />
              {cats.map(c => <Chip key={c} size="small" variant="outlined" label={c} />)}
            </Stack>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, lineHeight: 1.25, fontSize: { xs: '1.6rem', md: '2.1rem' }, wordBreak: 'break-word' }}>
              {knowledge?.title}
            </Typography>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ my: 2 }}>
              <Avatar sx={{ bgcolor: 'primary.main' }}>{(authors || '?').charAt(0).toUpperCase()}</Avatar>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{authors || 'Unknown author'}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {knowledge?.createdAt ? new Date(knowledge.createdAt).toLocaleString() : ''}
                </Typography>
              </Box>
            </Stack>
            <Divider sx={{ mb: 2 }} />
            <div className="ks-article">{knowledge?.description}</div>
          </Panel>
        </Box>

        {/* side column: sticky details + attachments */}
        <Box sx={{ position: { lg: 'sticky' }, top: { lg: 84 }, minWidth: 0 }}>
          <Panel title="Details" sx={{ mb: 2 }}>
            <Stack spacing={1.25}>
              <Typography variant="body2"><b>Author:</b> {authors}</Typography>
              <Typography variant="body2"><b>Category:</b> {cats.join(', ')}</Typography>
              <Typography variant="body2"><b>Published:</b> {new Date(knowledge?.createdAt).toLocaleString()}</Typography>
            </Stack>
            <Button variant='contained' fullWidth sx={{
              mt: 2.5,
              backgroundColor: "#cd1717",
              fontWeight: "600",
              boxShadow: 'none',
              "&:hover": { background: "#d32727" }
            }}
              endIcon={<DeleteIcon />}
              onClick={deleteSingleKnowledge}
            > Delete </Button>
          </Panel>

          <Panel
            title="Other's Attachments"
            noPad
            action={
              <Button component="label" role={undefined} variant="outlined" size="small" tabIndex={-1} startIcon={<CloudUploadIcon />}>
                Upload
                <VisuallyHiddenInput type="file" accept='.docx,.doc,.pptx,.ppt,.xlsx,.xls, .pdf' onChange={(e) => {
                  attachmentUpload(e)
                }} />
              </Button>
            }
          >
            {othersFile?.length ? (
              <Stack divider={<Divider />}>
                {othersFile.map((row) => (
                  <Stack key={row._id} direction="row" alignItems="center" spacing={1.5} sx={{ px: 2, py: 1.25 }}>
                    <Avatar variant="rounded" sx={{ bgcolor: '#e0e7ff', color: 'primary.main', width: 38, height: 38 }}>
                      <InsertDriveFileIcon fontSize="small" />
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" noWrap title={FromPathTofileName(row.link)} sx={{ fontWeight: 600 }}>
                        {truncateWithEllipsis(FromPathTofileName(row.link), 28)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">{mappingFormatValue(row.fileType)}</Typography>
                    </Box>
                    <IconButton aria-label="download" size="small" onClick={() => attachmentDownload(row._id, FromPathTofileName(row.link))}>
                      <CloudDownloadIcon />
                    </IconButton>
                    <IconButton aria-label="delete" size="small" onClick={() => attachmentDelete(row._id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                ))}
              </Stack>
            ) : (
              <EmptyState title="No attachments" hint="Upload a document to share it here." />
            )}
          </Panel>
        </Box>

      </Box>
    </PageShell>
  );
}

export default SingleKnowledge;
