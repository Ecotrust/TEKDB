import { useState } from "react";
import { Toast, ToastContainer } from "react-bootstrap";
import styles from "./export-links.module.css";

type ExportLinksProps = {
  csvLink: () => Promise<void>;
  xlsxLink: () => Promise<void>;
};

const ExportLinks: React.FC<ExportLinksProps> = ({ csvLink, xlsxLink }) => {
  const [showError, setShowError] = useState(false);

  const runExport = async (exportFn: () => Promise<void>) => {
    setShowError(false);
    try {
      await exportFn();
    } catch (error) {
      console.error("Export failed", error);
      setShowError(true);
    }
  };

  return (
    <>
      <div className={styles.exportLinks}>
        <span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="14.571"
            viewBox="0 0 12 14.571"
          >
            <path
              id="Icon_material-file-download"
              data-name="Icon material-file-download"
              d="M19.5,9.643H16.071V4.5H10.929V9.643H7.5l6,6Zm-12,7.714v1.714h12V17.357Z"
              transform="translate(-7.5 -4.5)"
            />
          </svg>
        </span>
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            runExport(csvLink);
          }}
        >
          .csv
        </a>{" "}
        |{" "}
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            runExport(xlsxLink);
          }}
        >
          .xls
        </a>
      </div>
      <ToastContainer
        position="bottom-end"
        containerPosition="fixed"
        className="p-3"
      >
        <Toast
          bg="danger"
          show={showError}
          onClose={() => setShowError(false)}
          delay={6000}
          autohide
        >
          <Toast.Header>
            <strong className="me-auto">Export failed</strong>
          </Toast.Header>
          <Toast.Body className="text-white">
            Something went wrong while exporting. Please try again.
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </>
  );
};

export default ExportLinks;
