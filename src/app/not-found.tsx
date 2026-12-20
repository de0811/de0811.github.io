import Link from "next/link";
import { ROUTES } from "@/lib/site";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <section className={`container ${styles.wrapper}`} aria-labelledby="not-found-heading">
      <div className={styles.inner}>
        <p className={styles.code}>404</p>
        <h1 id="not-found-heading" className={styles.title}>
          요청한 페이지를 찾을 수 없습니다
        </h1>
        <p className={styles.description}>
          주소가 변경되었거나 존재하지 않는 경로입니다. 아래 메뉴에서 이력서 또는 기술 블로그로
          이동할 수 있습니다.
        </p>
        <div className={styles.actions}>
          <Link href={ROUTES.HOME} className={styles.primaryLink}>
            이력서 메인으로
          </Link>
          <Link href={ROUTES.BLOG} className={styles.secondaryLink}>
            기술 블로그 목록
          </Link>
        </div>
      </div>
    </section>
  );
}
