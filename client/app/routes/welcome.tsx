import { useState } from "react";
import { BsInfoCircle, BsXSquareFill } from "react-icons/bs";
import { Collapse } from "react-bootstrap";
import { usePageContentAndSiteInfo } from "../api/pageContent";
import { useLogin } from "../context/loginContext";
import Arrow from "../components/arrow";

import styles from "./welcome.module.css";

const WelcomePage: React.FC = () => {
  const { pageContent, siteInfo } = usePageContentAndSiteInfo();
  const { loginForm, setShowLoginModal } = useLogin();
  const isAuthenticated = loginForm.isAuthenticated;

  const [showAttribution, setShowAttribution] = useState(false);

  return (
    <div className={`container ${styles.welcomeContainer}`}>
      <div className="row gx-4 align-items-center">
        <div
          className={`col-lg-5 ${styles.leftColumn} ${styles.homepageColumn}`}
        >
          <div
            className={styles.welcomeContentWrapper}
            dangerouslySetInnerHTML={{ __html: pageContent?.pageContent || "" }}
          ></div>
          <div className={styles.welcomeLoginButtonWrapper}>
            {!isAuthenticated ? (
              <button
                type="button"
                className={`btn ${styles.welcomeLoginBtn}`}
                onClick={() => setShowLoginModal(true)}
              >
                Login <Arrow direction="right" />
              </button>
            ) : (
              <a
                href="/explore"
                type="button"
                className={`btn ${styles.welcomeLoginBtn}`}
              >
                Explore <Arrow direction="right" />
              </a>
            )}
          </div>
        </div>
        <div
          className={`col-lg-7 ${styles.rightColumn} ${styles.homepageColumn}`}
        >
          <div className={styles.projImageSelectWrapper}>
            <img
              src={`http://127.0.0.1:8000${siteInfo?.proj_image_select || ""}`}
              alt="project image"
            ></img>
          </div>
          {siteInfo && siteInfo.home_image_attribution && (
            <div className={styles.projImageAttribution}>
              <button
                className={styles.attributionToggle}
                role="button"
                aria-expanded={showAttribution}
                aria-controls="collapseAttribution"
                onClick={() => setShowAttribution((show) => !show)}
              >
                {showAttribution ? <BsXSquareFill /> : <BsInfoCircle />}
              </button>
              <Collapse in={showAttribution}>
                <div id="collapseAttribution">
                  <p
                    className={styles.attributionText}
                    dangerouslySetInnerHTML={{
                      __html: siteInfo.home_image_attribution,
                    }}
                  ></p>
                </div>
              </Collapse>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
