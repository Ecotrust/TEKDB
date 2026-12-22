import { BsArrowLeft, BsArrowRight } from "react-icons/bs";

import styles from "./arrow.module.css";


const Arrow = ({ direction }: { direction: "left" | "right" }) => (
    <>
    {direction === "right" ? <BsArrowRight className={styles.arrowRight} /> : <BsArrowLeft className={styles.arrowLeft} />}
    </>
);

export default Arrow;
