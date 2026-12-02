import Image from "next/image";
import styles from "./brand-logo.module.css";

export default function BrandLogo({ compact = false }: { compact?: boolean }) {
  return <Image src="/gonza-brands-logo.png" alt="Gonza Brands Co. Ltd" width={3178} height={1322}
    sizes={compact ? "150px" : "190px"} className={compact ? styles.compact : styles.logo} />;
}
