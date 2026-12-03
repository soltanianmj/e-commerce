// components/Pagination/Pagination.js
"use client";

import { Pagination as AntPagination } from "antd";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./Pagination.module.css";

const Pagination = ({
  current,
  total,
  pageSize = 20,
  onChange,
  disabled = false,
  showSizeChanger = false,
  showQuickJumper = false,
  showInfo = true,
  className = "",
  infoClassName = "",
  wrapperClassName = "",
  ...props
}) => {
  // Custom item renderer with chevron icons
  const itemRender = (page, type, originalElement) => {
    if (type === "prev") {
      return (
        <span className={styles.paginationArrow}>
          <ChevronLeft size={18} />
        </span>
      );
    }
    if (type === "next") {
      return (
        <span className={styles.paginationArrow}>
          <ChevronRight size={18} />
        </span>
      );
    }
    return originalElement;
  };

  // Calculate pagination info
  const getPaginationInfo = () => {
    if (total === 0) return "هیچ موردی یافت نشد";
    const start = (current - 1) * pageSize + 1;
    const end = Math.min(current * pageSize, total);
    return `نمایش ${start} تا ${end} از ${total} مورد`;
  };

  return (
    <div className={`${styles.paginationWrapper} ${wrapperClassName}`}>
      {showInfo && (
        <div className={`${styles.paginationInfo} ${infoClassName}`}>
          {getPaginationInfo()}
        </div>
      )}
      <div className={styles.paginationControls}>
        <AntPagination
          current={current}
          total={total}
          pageSize={pageSize}
          onChange={onChange}
          disabled={disabled}
          showSizeChanger={showSizeChanger}
          showQuickJumper={showQuickJumper}
          itemRender={itemRender}
          {...props}
        />
      </div>
    </div>
  );
};

export default Pagination;
