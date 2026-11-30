import { useTranslations } from "next-intl";

import styles from "./EditorialDirectory.module.css";

// Public masthead supplied by the editorial team. CMS account names and the
// legacy team-members feed do not determine the people or roles listed here.
const EDITORIAL_GROUPS = [
  { role: "board", names: ["Iwel Sastra", "Budimulyanto"] },
  { role: "newsroom", names: ["Amelia", "Zidan", "Donny"] },
  { role: "video", names: ["Rio"] },
  { role: "multimedia", names: ["Dewa"] },
] as const;

export function EditorialDirectory() {
  const t = useTranslations("about.directory");

  return (
    <section className={styles.directory} aria-labelledby="editorial-directory-heading">
      <header className={styles.heading}>
        <span className={styles.accent} aria-hidden="true" />
        <h1 id="editorial-directory-heading" className={styles.title}>
          {t("title")}
        </h1>
      </header>

      <dl className={styles.roster}>
        {EDITORIAL_GROUPS.map(({ role, names }) => (
          <div key={role} className={styles.group}>
            <dt className={styles.role}>{t(role)}</dt>
            <dd className={styles.people}>
              <ul className={styles.names}>
                {names.map((name) => <li key={name}>{name}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
