"use client";

import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "../../store/useAppStore";
import { withBasePath } from "@/config/site";

/**
 * Header Component - Top navigation bar
 *
 * Client Component that provides:
 * - Logo and app title
 * - Theme toggle (dark/light mode)
 * - Hamburger menu for navigation
 * - Responsive navigation menu
 *
 * This is a client component because it:
 * - Uses Next.js router for navigation
 * - Manages menu state (open/close)
 * - Accesses Zustand store for theme state
 * - Handles user interactions (click events)
 *
 * Navigation items:
 * - Home
 * - Explanation (fiscal concepts)
 * - About
 * - Privacy
 *
 * @returns JSX.Element - The header app bar
 */
export const Header: React.FC = () => {
  /** Next.js router for programmatic navigation */
  const router = useRouter();

  /** Menu anchor element for Material-UI Menu positioning */
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  /** Whether the navigation menu is currently open */
  const menuOpen = Boolean(anchorEl);

  /** Current theme mode from Zustand store */
  const themeMode = useAppStore((state) => state.themeMode);

  /** Theme toggle function from Zustand store */
  const toggleTheme = useAppStore((state) => state.toggleTheme);

  /**
   * Opens the navigation menu
   * @param event - Mouse event from icon button click
   */
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  /**
   * Closes the navigation menu
   */
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  /**
   * Navigates to specified path and closes menu
   * @param path - Destination route path
   */
  const handleNavigate = (path: string) => {
    router.push(path);
    handleMenuClose();
  };

  // Main render of the Header
  return (
    <AppBar
      position="static"
      color="default"
      elevation={1}
      sx={{ bgcolor: "background.paper" }}
    >
      <Toolbar>
        {/* App clickable logo */}
        <Link href="/" aria-label="header logo">
          <Box
            component="img"
            src={withBasePath("/LOGO.png")}
            alt="app logo"
            sx={{ height: 50, mr: 2, cursor: "pointer" }}
          />
        </Link>

        {/* App Title */}
        <Typography
          variant="h6"
          component="div"
          aria-label="header title"
          sx={{ flexGrow: 1, fontWeight: "bold" }}
        >
          FISCO FIASCO
        </Typography>

        {/* Theme Toggle */}
        <Tooltip title={themeMode === "dark" ? "Tema chiaro" : "Tema scuro"}>
          <IconButton
            color="inherit"
            aria-label="toggle theme"
            onClick={toggleTheme}
            sx={{ mr: 1 }}
          >
            {themeMode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Tooltip>

        {/* Hamburger Menu for App Navigation */}
        <IconButton
          edge="end"
          color="inherit"
          aria-label="header navigation menu"
          onClick={handleMenuOpen}
        >
          <MenuIcon />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          open={menuOpen}
          onClose={handleMenuClose}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
        >
          <MenuItem
            onClick={() => handleNavigate("/")}
            sx={{ fontWeight: "bold", paddingX: 5 }}
          >
            Home
          </MenuItem>
          <Divider />
          <MenuItem
            onClick={() => handleNavigate("/explanation")}
            sx={{ fontWeight: "bold", paddingX: 5 }}
          >
            Concetti
          </MenuItem>
          <Divider />
          <MenuItem
            onClick={() => handleNavigate("/about")}
            sx={{ fontWeight: "bold", paddingX: 5 }}
          >
            About
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};
