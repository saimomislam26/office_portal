import React from 'react'
import { Avatar, Box, Card, CardActionArea, Chip, Stack, Typography } from '@mui/material'
import OndemandVideoIcon from '@mui/icons-material/OndemandVideo';
import ArticleIcon from '@mui/icons-material/Article';
import { useNavigate } from 'react-router-dom';
import { CardGrid, EmptyState } from '../shared/ui';
import './style.css';

const THUMBS = [
    'linear-gradient(135deg,#4f46e5,#7c3aed)',
    'linear-gradient(135deg,#0ea5e9,#06b6d4)',
    'linear-gradient(135deg,#f59e0b,#ef4444)',
    'linear-gradient(135deg,#10b981,#06b6d4)',
    'linear-gradient(135deg,#ec4899,#8b5cf6)',
];

const Gallery = ({ allBlog }) => {
    const navigate = useNavigate();
    const list = allBlog || [];

    if (!list.length) {
        return <EmptyState title="No knowledge found" hint="Try a different type, filter or search term." />;
    }

    return (
        <CardGrid cols={4}>
            {list.map((v, i) => {
                const isVideo = v.knowledgeType === 'video';
                const authors = Array.isArray(v.author) ? v.author.map(a => a.name).filter(Boolean) : [];
                return (
                    <Card key={v._id} elevation={0} className="ks-card" sx={{ border: '1px solid #e8ebf3', borderRadius: 4, overflow: 'hidden' }}>
                        <CardActionArea onClick={() => navigate(`/knowledge_shareing/${v._id}`)} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
                            <Box sx={{ position: 'relative', height: 150, background: THUMBS[i % THUMBS.length], display: 'grid', placeItems: 'center', color: '#fff' }}>
                                {isVideo
                                    ? <OndemandVideoIcon className="ks-thumb-icon" sx={{ fontSize: 56, opacity: .95 }} />
                                    : <ArticleIcon className="ks-thumb-icon" sx={{ fontSize: 56, opacity: .95 }} />}
                                <Chip size="small" label={isVideo ? 'Video' : 'Blog'} sx={{ position: 'absolute', top: 12, left: 12, bgcolor: 'rgba(255,255,255,.92)', fontWeight: 700 }} />
                                {v.knowledgeCategory && (
                                    <Chip size="small" label={v.knowledgeCategory} sx={{ position: 'absolute', top: 12, right: 12, bgcolor: 'rgba(0,0,0,.35)', color: '#fff', textTransform: 'capitalize' }} />
                                )}
                            </Box>
                            <Box sx={{ p: 2, flex: 1, width: '100%' }}>
                                <Typography title={v.title} variant="subtitle1" className="ks-clamp-2" sx={{ fontWeight: 700, lineHeight: 1.35, minHeight: '2.7em' }}>
                                    {v.title}
                                </Typography>
                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
                                    <Avatar sx={{ width: 26, height: 26, fontSize: 13, bgcolor: 'primary.main' }}>
                                        {(authors[0] || '?').charAt(0).toUpperCase()}
                                    </Avatar>
                                    <Typography variant="caption" color="text.secondary" noWrap>
                                        {authors.length ? authors.join(', ') : 'Unknown author'}
                                        {v.createdAt ? ` · ${new Date(v.createdAt).toLocaleDateString()}` : ''}
                                    </Typography>
                                </Stack>
                            </Box>
                        </CardActionArea>
                    </Card>
                );
            })}
        </CardGrid>
    )
}

export default Gallery
