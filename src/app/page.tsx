import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import dashboardPreview from "../../assets/admin-dashboard.png";
import styles from "./landing.module.css";

export const metadata: Metadata = {
  title: "CAMPUS OS | College Management System",
  description: "Explore schedules, assignments, attendance, and results in CAMPUS OS, a college management system with a dashboard for each campus role.",
};

const features = [
  {
    icon: "/calendar.png",
    accent: "bg-lamaSky",
    title: "Class schedules",
    description: "See the weekly timetable and find out when classes and workshops meet.",
  },
  {
    icon: "/assignment.png",
    accent: "bg-lamaPurple",
    title: "Assignments",
    description: "Check assignment deadlines and see which class each one belongs to.",
  },
  {
    icon: "/result.png",
    accent: "bg-lamaYellowLight",
    title: "Attendance and results",
    description: "Review attendance summaries and check assessment marks as they become available.",
  },
];

const roles = [
  { title: "Students", description: "Check your timetable, assignment deadlines, and assessment marks." },
  { title: "Teachers", description: "See your teaching schedule and manage assignments and results for your classes." },
  { title: "Parents", description: "Follow the schedule and academic results of your linked student." },
  { title: "Administrators", description: "Manage students, teachers, parents, subjects, and classes." },
];

export default function HomePage() {
  return (
    <div className={styles.site}>
      <a className={styles.skipLink} href="#main">Skip to content</a>

      <header className={styles.header}>
        <div className={`${styles.shell} ${styles.headerInner}`}>
          <Link className={styles.brand} href="/">
            <Image src="/logo.png" alt="" width={34} height={34} />
            CAMPUS OS
          </Link>
          <nav className={styles.nav} aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#roles">Dashboards</a>
          </nav>
          <Link className={styles.headerButton} href="/sign-in">Sign in</Link>
        </div>
      </header>

      <main id="main" className={styles.shell}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <h1 id="hero-title" className={styles.heroTitle}>
              Campus life,<span>in one place.</span>
            </h1>
            <p className={styles.intro}>
              Campus OS brings class schedules, assignments, attendance, and grades together.
              Students, teachers, parents, and administrators each get a dashboard for their role.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primaryButton} href="/sign-in">Sign in</Link>
              <a className={styles.secondaryButton} href="#features">Explore features</a>
            </div>
          </div>

          <figure className={styles.dashboardPreview}>
            <figcaption>Admin dashboard preview</figcaption>
            <Image
              src={dashboardPreview}
              alt="CAMPUS OS admin dashboard with attendance charts, a calendar, and announcements"
              priority
              sizes="(max-width: 820px) 100vw, (max-width: 1280px) 50vw, 610px"
              className={styles.dashboardImage}
            />
          </figure>
        </section>

        <section id="features" className={styles.features} aria-labelledby="features-title">
          <h2 id="features-title" className={styles.sectionTitle}>From timetables to final marks</h2>
          <div className={styles.featureGrid}>
            {features.map(({ icon, accent, title, description }) => (
              <article className={styles.feature} key={title}>
                <span className={`${styles.featureIcon} ${accent}`}>
                  <Image src={icon} alt="" width={23} height={23} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="roles" className={`${styles.roles} bg-lamaPurpleLight`} aria-labelledby="roles-title">
          <div className={styles.rolesIntro}>
            <h2 id="roles-title" className={styles.sectionTitle}>A dashboard for each role</h2>
            <p>The demo includes anonymized Open University marks and published assignment deadlines.</p>
            <Image
              src="/campus-courtyard.jpg"
              alt="Students walking through a tree-lined college courtyard"
              width={1448}
              height={1086}
              sizes="(max-width: 820px) 100vw, 360px"
              className={styles.campusImage}
            />
          </div>
          <div className={styles.roleGrid}>
            {roles.map(({ title, description }) => (
              <article className={styles.role} key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className={`${styles.footer} bg-lamaSkyLight`}>
        <div className={`${styles.shell} ${styles.footerInner}`}>
          <h2>Open your dashboard</h2>
          <Link className={styles.primaryButton} href="/sign-in">Sign in</Link>
        </div>
      </footer>
    </div>
  );
}
