import styles from "./export-links.module.css";

const ExportLinks: React.FC<{ csvLink: () => void; xlsxLink: () => void }> = ({
  csvLink,
  xlsxLink,
}) => (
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
        csvLink();
      }}
    >
      .csv
    </a>{" "}
    |{" "}
    <a
      href="#"
      onClick={(event) => {
        event.preventDefault();
        xlsxLink();
      }}
    >
      .xls
    </a>
  </div>
);

export default ExportLinks;
