import React, { useState } from 'react';
import { Box,Toolbar,IconButton } from '@mui/material';
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

import Header from './Header';
import Sidebar from './Sidebar';

interface LayoutProps {
    children: React.ReactNode;
    title: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title}) => {
    const [expanded, setExpanded] = useState(true);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    return (
        <Box sx={{ background: "#fafafa", minHeight: "100vh" }}>
            <div style={{ display: "flex" }}>
                <IconButton onClick={() => setExpanded(!expanded)}
                sx={{
                    position: "fixed",
                    top: 15,
                    left: expanded ? 245 : 75,
                    background: "#0078D7",
                    color: "white",
                    borderRadius: "50%",
                    zIndex: 1300,
                    transition: "left 0.5s ease-in-out, background 0.3s",
                    "&:hover": { background: "#005bb5" },
                }}
                >
                    {expanded ? <ChevronLeftIcon /> : <ChevronRightIcon />}
                </IconButton>
                
                {/* Sidebar */}
                <Sidebar expandedState={{ expanded, setExpanded }} />


                {/* Main Area (+Header) */}
                <div style={{
                    flexGrow: 1,
                    transition: "margin-left 0.5s ease-in-out",
                    marginLeft: expanded ? 240 : 70,
                    overflowX: "auto",
                    overflowY: "auto"
                }}>
                    {/* Header */}
                    <Header
                        expandedState={{ expanded, setExpanded }}
                        anchorMenu={{ anchorEl, setAnchorEl, open }}
                        title={title}
                    />
                    <Box>
                        {/* Main contents */}
                        {children}
                    </Box>
                </div>
            </div>
        </Box>
    );
};

export default Layout;
