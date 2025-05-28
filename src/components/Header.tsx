import React, { useEffect, useState } from "react";
import {
  IconButton,
  AppBar,
  Toolbar,
  Typography,
  Menu,
  MenuItem,
  Snackbar,
} from "@mui/material";
import AccountCircle from "@mui/icons-material/AccountCircle";
import apiClient from "../api/apiClient";
import { useNavigate } from "react-router-dom";

interface HeaderProps {
  expandedState: {
    expanded: boolean;
    setExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  };
  anchorMenu: {
    anchorEl: null | HTMLElement;
    setAnchorEl: React.Dispatch<React.SetStateAction<null | HTMLElement>>;
    open: boolean;
  };
  title: string;
}

const Header: React.FC<HeaderProps> = ({
  expandedState,
  anchorMenu,
  title,
}) => {
  const { expanded, setExpanded } = expandedState;
  const { anchorEl, setAnchorEl, open } = anchorMenu;
  const [headerName, setHeaderName] = useState<string>("");
  const [headerRole, setHeaderRole] = useState<string>("");

  const navigate = useNavigate();

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
      await apiClient.post("/auth/logout", {});
      navigate("/pws/login?loggedOut=true");
    } catch (e) {
      console.error("Logout failed", e);
    }
  };

  const getUserNameCookie = (): string => {
    const userNameCookie = document.cookie.match(
      new RegExp("(^| )user-name=([^;]+)")
    );
    return userNameCookie ? decodeURIComponent(userNameCookie[2]) : "";
  };

  const getUserRoleCookie = (): string => {
    const userRoleCookie = document.cookie.match(
      new RegExp("(^| )role=([^;]+)")
    );
    return userRoleCookie ? decodeURIComponent(userRoleCookie[2]) : "";
  };

  useEffect(() => {
    const userName = getUserNameCookie();
    setHeaderName(userName);
    const userRole = getUserRoleCookie();
    setHeaderRole(userRole);

  }, []);

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{ background: "#808080", boxShadow: "none", padding: 0 }}
    >
      <Toolbar sx={{ marginLeft: 5 }}>
        <Typography
          variant="h6"
          sx={{ flexGrow: 1, color: "#f8f8ff", textAlign: "left" }}
        >
          {title}
        </Typography>
        <Typography
          variant="h6"
          sx={{ flexGrow: 1, color: "#f8f8ff", textAlign: "end" }}
        >
          {headerName}
        </Typography>
        <IconButton onClick={handleMenu} color="inherit">
          <AccountCircle sx={{ color: "#f8f8ff" }} />
        </IconButton>
        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
          <MenuItem
            onClick={() => {
              handleClose();
              handleLogout();
            }}
          >
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
