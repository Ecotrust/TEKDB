import styles from './checkbox.module.css';

const Checkbox = ({
  label,
  onChange,
  checked,
}: {
  label: string;
  onChange: () => void;
  checked: boolean;
}) => {
  return (
    <span className={`${styles.checkboxControl}`}>
      <input
        type="checkbox"
        onChange={() => onChange()}
        checked={checked}
        aria-label={label}
        id={`check-${label.toLowerCase()}`}
        className={`${styles.checkboxInput}`}
      />
      <label htmlFor={`check-${label.toLowerCase()}`} className={styles.checkboxLabel}></label> {label}
    </span>
  );
};

export default Checkbox;
