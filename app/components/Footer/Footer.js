"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

import Logo from "../../assets/svg/logo.svg";
import LogoLight from "../../assets/svg/logo-light.svg";
import EnamadLogo from "../../assets/svg/enamad.svg";

import {
  MapPin,
  Phone,
  Mail,
  Clock,
  CreditCard,
  ShieldCheck,
  Truck,
  RefreshCw,
  ChevronDown,
} from "lucide-react";

import styles from "./Footer.module.css";
import { useTheme } from "../../context/ThemeContext";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { theme } = useTheme();

  const [openSections, setOpenSections] = useState({});
  const [mobile, setMobile] = useState(false);

  const quickLinks = [
    { name: "فروشگاه", href: "/product" },
    { name: "برندها", href: "/brands" },
    { name: "درباره ما", href: "/about" },
    { name: "تماس با ما", href: "/contact" },
    { name: "سوالات متداول", href: "/faq" },
  ];

  const customerService = [
    { name: "رویه‌های بازگشت", href: "/returns" },
    { name: "راهنمای خرید", href: "/guide" },
    { name: "حریم خصوصی", href: "/privacy" },
    { name: "قوانین و مقررات", href: "/terms" },
  ];

  const categories = [
    { name: "عطر", href: "/fragrance" },
    { name: "عطر و ادکلن", href: "/fragrance/eudoclon" },
    { name: "خوشبو کننده بدن", href: "/fragrance/body-freshener" },
  ];

  const paymentIcons = [
    { icon: CreditCard, label: "کارت اعتباری" },
    { icon: ShieldCheck, label: "پرداخت امن" },
    { icon: Truck, label: "ارسال سریع" },
    { icon: RefreshCw, label: "بازگشت آسان" },
  ];

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  useEffect(() => {
    const handleResize = () => {
      setMobile(window.innerWidth <= 768);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const renderLinks = (links, sectionKey, title) => {
    const isOpen = openSections[sectionKey] || false;

    return (
      <div className={styles.footerColumn}>
        <div
          className={styles.columnHeader}
          onClick={() => mobile && toggleSection(sectionKey)}
          role={mobile ? "button" : undefined}
          tabIndex={mobile ? 0 : undefined}
          onKeyDown={(e) => {
            if (mobile && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              toggleSection(sectionKey);
            }
          }}
          aria-expanded={mobile ? isOpen : undefined}>
          <h4 className={styles.columnTitle}>{title}</h4>

          {mobile && (
            <ChevronDown
              size={18}
              className={`${styles.accordionIcon} ${
                isOpen ? styles.accordionIconOpen : ""
              }`}
            />
          )}
        </div>

        <ul
          className={`${styles.footerLinks} ${
            mobile
              ? isOpen
                ? styles.footerLinksOpen
                : styles.footerLinksClosed
              : ""
          }`}>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.name}</Link>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <footer className={styles.footer} dir="rtl">
      <div className={styles.container}>
        {/* Main Footer Content */}

        <div className={styles.footerContent}>
          {/* Column 1: Brand & About */}

          <div className={`${styles.footerColumn} ${styles.brandColumn}`}>
            <Link href="/" className={styles.footerLogo}>
              <Image
                src={theme === "dark" ? Logo : LogoLight}
                alt="آولیس"
                width={120}
                height={40}
                className={styles.logoImage}
                priority
              />
            </Link>

            <p className={styles.brandDescription}>
              آولیس؛ مقصدی مطمئن برای خرید عطر، محصولات آرایشی و بهداشتی. با
              مجموعه‌ای متنوع از بیش از ۱۰۰۰ برند معتبر جهانی، تضمین اصالت کالا
              و تجربه‌ای لذت‌بخش از خرید.
            </p>

            {/* Contact Information */}

            <div className={styles.contactInfo}>
              <div className={styles.contactItem}>
                <MapPin size={18} className={styles.contactIcon} />
                <span>تهران، خیابان ولیعصر، پلاک ۱۲۳</span>
              </div>

              <div className={styles.contactItem}>
                <Phone size={18} className={styles.contactIcon} />
                <span>۰۹۳۵۳۳۹۹۲۰۱</span>
              </div>

              <div className={styles.contactItem}>
                <Mail size={18} className={styles.contactIcon} />
                <span>info@avelisse.ir</span>
              </div>

              <div className={styles.contactItem}>
                <Clock size={18} className={styles.contactIcon} />
                <span>شنبه تا پنجشنبه ۹ الی ۲۱</span>
              </div>
            </div>

            {/* Enamad Logo */}

            <div className={styles.enamadWrapper}>
              <a
                href="https://trustseal.enamad.ir/?id=9022204&Code=2Otl5BEl2sl75bi9wx7FRgmki262TyVL"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="استعلام نماد اعتماد الکترونیکی آولیس"
                className={styles.enamadLink}>
                <Image
                  src={EnamadLogo}
                  alt="نماد اعتماد الکترونیکی آولیس"
                  width={90}
                  height={110}
                  className={styles.enamadImage}
                />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}

          {renderLinks(quickLinks, "quickLinks", "دسترسی سریع")}

          {/* Column 3: Customer Service */}

          {renderLinks(customerService, "customerService", "خدمات مشتریان")}

          {/* Column 4: Categories */}

          {renderLinks(categories, "categories", "دسته‌بندی‌ها")}
        </div>

        {/* Payment & Trust Icons */}

        <div className={styles.footerBottom}>
          <div className={styles.paymentSection}>
            {paymentIcons.map((item) => (
              <div key={item.label} className={styles.paymentItem}>
                <item.icon size={20} className={styles.paymentIcon} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Copyright */}

        <div className={styles.copyright}>
          <p>© {currentYear} آولیس. تمامی حقوق محفوظ است.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
