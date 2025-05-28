import React from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import TrainIcon from '@mui/icons-material/Train';

const Sidebar = ({
  expandedState,
}: {
  expandedState: {
    expanded: boolean;
    setExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  };
}) => {
  const { expanded } = expandedState;

  return (
    <Drawer
      variant="permanent"
      sx={{
        position: 'fixed',
        width: expanded ? 240 : 70,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: expanded ? 240 : 70,
          backgroundColor: "#0F0F0F",
          color: "white",
          transition: "width 0.5s ease-in-out",
          position: "fixed",
          height: "100%",
        },
      }}
    >
      <List sx={{ mx: 2, my: 1 }}>
        {[
          { icon: <HomeIcon />, text: "社内システム", href: "/" },
          { icon: <MonetizationOnIcon />, text: "PWS", href: "/pws" },
          { icon: <TrainIcon />, text: "通勤費簡略化", href: "/commute-cost" },
          { icon: <DirectionsCarIcon />, text: "sample", href: "#" },
        ].map((item, index) => (
          <React.Fragment key={item.text}>
            {index === 1 && (
              <Divider sx={{ my: 1, backgroundColor: "#C0C0C0" }} />
            )}
            <ListItem
              component="a"
              href={item.href}
              sx={{
                height: 50,
                "&:hover": { background: "#333" },
                display: "flex",
                alignItems: "center",
                transition: "padding 0.5s ease-in-out",
                paddingLeft: expanded ? 2 : 1,
              }}
            >
              <ListItemIcon sx={{ color: "white" }}>{item.icon}</ListItemIcon>
              <Box
                sx={{
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  transition:
                    "opacity 0.5s ease-in-out, width 0.5s ease-in-out",
                  width: expanded ? "auto" : 0,
                  opacity: expanded ? 1 : 0,
                }}
              >
                <ListItemText primary={item.text} sx={{ color: "white" }} />
              </Box>
            </ListItem>
          </React.Fragment>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;
