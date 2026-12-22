import React from "react";
import { Link } from "react-router";
import { Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import LoginModal from "./login-modal";
import { useLogin } from "../context/loginContext";
import { djangoBaseUrl } from "../api/tekdbApi";

import styles from "./header.module.css";

export type HeaderProps = {
  projIcons: {
    logo: string;
  };
  projTextPlacement: string;
  projLogoText: string;
  pageTitle: string;
  isAuthenticated?: boolean;
};

const Header: React.FC<HeaderProps> = ({
  projIcons,
  projTextPlacement,
  projLogoText,
  pageTitle,
}) => {
  const { loginForm, showLoginModal, setShowLoginModal } = useLogin();

  const logoUrl = projIcons.logo || "";

  return (
    <header>
      <Navbar expand="md" className={styles.header}>
        <Container>
          <Navbar.Brand className={`${styles.navbarBrand}`} href="/">
            <div
              className={`${styles.navbarBrandWrapper} ${styles[`text-${projTextPlacement}`]}`}
              style={{ backgroundImage: `url(${logoUrl})` }}
            >
              <div className={styles.navbarBrandText}>{projLogoText}</div>
            </div>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="navbarSupportedContent" />
          <Nav></Nav>
          <Navbar.Collapse id="navbarSupportedContent">
            <ul
              className={`navbar-nav ${styles.navbarNav}`}
            >
              <li
                className={`nav-item ${styles.navItem} ${pageTitle === "About" ? styles.active : ""}`}
              >
                <Link to="/about" className={`nav-link ${styles.navLink}`}>
                  About
                </Link>
              </li>
              <li
                className={`nav-item ${styles.navItem} ${pageTitle === "Results" || pageTitle === "Search" ? styles.active : ""}`}
              >
                <>
                  {loginForm.isAuthenticated ? (
                    <Link
                      to="/explore"
                      className={`nav-link ${styles.navLink} nav-explore`}
                    >
                      Search
                    </Link>
                  ) : (
                    <a
                      className={`nav-link ${styles.navLink} nav-explore ${styles.disabled}`}
                    >
                      Search
                    </a>
                  )}
                </>
              </li>
              <li
                className={`nav-item ${styles.navItem} ${pageTitle === "Help" ? styles.active : ""}`}
              >
                <Link to="/help" className={`nav-link ${styles.navLink}`}>
                  Help
                </Link>
              </li>
              {loginForm.isAuthenticated ? (
                <NavDropdown
                  title={loginForm?.username}
                  className={`nav-item ${styles.navItem} dropdown ${styles.userMenu}`}
                  align="end"
                >
                  <NavDropdown.Item
                    href={`${djangoBaseUrl}/admin/`}
                    target="_blank"
                  >
                    Administration
                  </NavDropdown.Item>
                  <NavDropdown.Item href="/logout?next=/">
                    Logout
                  </NavDropdown.Item>
                </NavDropdown>
              ) : (
                <li className={`nav-item ${styles.navItem} ${styles.userMenu}`}>
                  <button
                    className={`header-button ${styles.navLink}`}
                    onClick={() => setShowLoginModal(true)}
                  >
                    Login
                  </button>
                </li>
              )}
            </ul>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <LoginModal
        show={showLoginModal}
        handleClose={() => setShowLoginModal(false)}
        handleSubmit={loginForm.formAction}
        isPending={loginForm.isPending}
        error={loginForm.error}
      />
    </header>
  );
};

export default Header;
