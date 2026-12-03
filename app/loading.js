"use client";
import styles from "./loading.module.css";
import { Loader } from "lucide-react";

export default function Loading() {
  return (
    <div className={styles.main}>
      <Loader className={styles.spinner} size={32} />
    </div>
  );
}
