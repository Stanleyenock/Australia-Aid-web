import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Download,
  LogIn,
  Menu,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import "./App.css";


import { AuthProvider, useAuth } from './context/AuthContext';
import { supabase } from './lib/supabase';
import Brand from './components/layout/Brand';


const categories = [
  {
    title: "Raising kids",
    description:
      "Help when having a baby, as kids go through school and when parents separate.",
    image: "/images/family.jpg",
    href: "/browse/raising-kids",
  },
  {
    title: "Living arrangements",
    description:
      "Information to help with housing, natural disasters, family and domestic violence, online crime and travelling to and from Australia.",
    image: "/images/housing.jpg",
    href: "/browse/living-arrangements",
  },
  {
    title: "Ageing",
    description:
      "Help when retiring, getting older and accessing aged care services.",
    image: "/images/ageing.jpg",
    href: "/browse/ageing",
  },
  {
    title: "Work",
    description:
      "Help when recently unemployed, looking for work and when returning to work after a break.",
    image: "/images/work.jpg",
    href: "/browse/work",
  },
  {
    title: "Education",
    description:
      "Help to find a course or apprenticeship, manage your current study, or upgrade your professional skills.",
    image: "/images/education.jpg",
    href: "/browse/education",
  },
  {
    title: "Health and disability",
    description:
      "Find out what help and support is available for people with illness, injury or disability.",
    image: "/images/health.jpg",
    href: "/browse/health",
  },
];

const familyTopics = [
  {
    slug: "having-a-baby",
    title: "Having a baby",
    description:
      "Find out about help and support you can get if you're planning, expecting or you've had a baby.",
    image: "/images/baby.jpg",
  },
  {
    slug: "growing-up",
    title: "Growing up",
    description:
      "If you’re raising a child from a toddler up to the teenage years, find out about Centrelink, education and managing their health.",
    image: "/images/growing-up.jpg",
  },
  {
    slug: "separated-parents",
    title: "Separated parents",
    description:
      "Find out what help is available when separating from a partner you have a child or children with.",
    image: "/images/separated-parents.jpg",
  },
];


function Header() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const navigate = useNavigate();
  const closeMenu = () => setOpen(false);

  async function handleSignOut() {
    setSignOutError("");
    try {
      await signOut();
      closeMenu();
      navigate("/");
    } catch (signOutError) {
      setSignOutError(signOutError.message);
    }
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand inverse />
        <button
          className="mobile-menu"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={25} /> : <Menu size={25} />}
        </button>
        <nav
          id="primary-navigation"
          className={`primary-nav${open ? " primary-nav--open" : ""}`}
          aria-label="Main navigation"
        >
          <div className="nav-main">
            <NavLink to="/" onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink to="/browse" onClick={closeMenu}>
              Browse
            </NavLink>
            <NavLink to="/browse" className="search-link" onClick={closeMenu}>
              Search <Search size={20} />
            </NavLink>
            {user?.role === "admin" && (
              <NavLink to="/admin/dashboard" onClick={closeMenu}>
                Dashboard
              </NavLink>
            )}
            {user?.role === "user" && (
              <NavLink to="/account" onClick={closeMenu}>
                My account
              </NavLink>
            )}
            {!user ? (
              <Link className="header-signin" to="/sign-in" onClick={closeMenu}>
                Sign in <LogIn size={19} />
              </Link>
            ) : (
              <button
                className="header-signin"
                type="button"
                onClick={handleSignOut}
              >
                Sign out <LogIn size={19} />
              </button>
            )}
          </div>
          <div className="nav-account">
            {!user && (
              <Link to="/create-account" onClick={closeMenu}>
                Create account
              </Link>
            )}
            <Link to="/help" onClick={closeMenu}>
              Help
            </Link>
          </div>
          {signOutError && (
            <div className="header-signout-error" role="alert">
              {signOutError}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer" id="site-footer">
      <div className="footer-inner">
        <div className="footer-columns">
          <section>
            <h2>About this site</h2>
            <Link to="/about">About AusAid</Link>
            <Link to="/help">Help using AusAid</Link>
            <Link to="/admin">Administrator sign in</Link>
          </section>
          <section>
            <h2>Browse</h2>
            {categories.slice(0, 6).map(({ title, href }) => (
              <Link key={title} to={href}>
                {title}
              </Link>
            ))}
          </section>
        </div>
        <div className="footer-legal">
          <Link to="/help">Help and accessibility</Link>
          <span>AusAid service information</span>
        </div>
        <div className="footer-acknowledgement">
          <Brand inverse />
          <p>
            We acknowledge the Traditional Custodians of the lands we live on.
            We pay our respects to all Elders, past and present, of all
            Aboriginal and Torres Strait Islander nations.
          </p>
        </div>
      </div>
    </footer>
  );
}

function PublicLayout({ children }) {
  const location = useLocation();
  return (
    <>
      <Header key={location.pathname} />
      {children}
      <Footer />
    </>
  );
}

function Breadcrumb({ current, parent }) {
  return (
    <div className="breadcrumb">
      <Link to="/">Home</Link>
      {parent && (
        <>
          <ChevronRight size={17} />
          <Link to={parent.to}>{parent.label}</Link>
        </>
      )}
      <ChevronRight size={17} />
      <span>{current}</span>
    </div>
  );
}

function CategoryCard({ category }) {
  return (
    <Link className="category-card" to={category.href}>
      <img src={category.image} alt="" />
      <div className="category-card__body">
        <h2>{category.title}</h2>
        <p>{category.description}</p>
        <ChevronRight className="card-arrow" size={20} />
      </div>
    </Link>
  );
}

function HomePage() {
  const { user } = useAuth();
  return (
    <PublicLayout>
      <main className="home-page page-width">
        <section className="intro">
          <h1>We're here to help</h1>
          <p>Access services from one place.</p>
        </section>
        <div className="home-grid">
          <section className="sign-in-prompt">
            <h2>
              {user ? `Welcome, ${user.fullName.split(" ")[0]}` : "Sign in"}
            </h2>
            {user ? (
              <div className="welcome-actions">
                <Link
                  className="button button--dark"
                  to={user.role === "admin" ? "/admin/dashboard" : "/account"}
                >
                  Go to your account <ArrowRight size={17} />
                </Link>
                <p>Your AusAid account is ready.</p>
              </div>
            ) : (
              <>
                <div className="signin-actions">
                  <Link className="button button--dark" to="/sign-in">
                    Sign in <LogIn size={17} />
                  </Link>
                  <span>or</span>
                  <Link className="text-link" to="/create-account">
                    Create account
                  </Link>
                </div>
                <hr />
                <p>
                  Already have a myGov account? You don't need to create a new
                  one. Sign in with myGov details.
                </p>
              </>
            )}
          </section>
          <section className="support-feature">
            <div className="support-feature__copy">
              <h2>Find support</h2>
              <p>
                Explore what help is available to support you through different
                stages of your life.
              </p>
              <Link className="button button--outline" to="/browse">
                Explore
              </Link>
            </div>
            <img
              src="/images/family-support.jpg"
              alt="A parent and child looking at a phone together"
            />
          </section>
        </div>
        <section className="home-browse">
          <div className="section-heading">
            <div>
              <span className="eyebrow">AUS AID SERVICES</span>
              <h2>Find help for every stage of life</h2>
            </div>
            <Link to="/browse" className="text-link">
              Browse all services <ArrowRight size={17} />
            </Link>
          </div>
          <div className="category-grid category-grid--three">
            {categories.slice(0, 3).map((category) => (
              <CategoryCard key={category.title} category={category} />
            ))}
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}

function BrowsePage() {
  const [query, setQuery] = useState("");
  const shown = categories.filter(({ title, description }) =>
    `${title} ${description}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <PublicLayout>
      <div className="category-nav">
        <div>
          {categories.map(({ title, href }) => (
            <Link key={title} to={href}>
              {title}
            </Link>
          ))}
        </div>
      </div>
      <main className="content-page page-width">
        <Breadcrumb current="Find services" />
        <div className="page-title-row">
          <div>
            <span className="eyebrow">AUS AID SERVICES</span>
            <h1>Find services</h1>
            <p className="lead">
              Find payments, programs and support that can help.
            </p>
          </div>
        </div>
        <label className="search-box">
          <Search size={20} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search services"
            aria-label="Search services"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X size={18} />
            </button>
          )}
        </label>
        <div className="category-grid">
          {shown.map((category) => (
            <CategoryCard key={category.title} category={category} />
          ))}
        </div>
        {shown.length === 0 && (
          <p className="empty-state">
            No services match “{query}”. Try another search.
          </p>
        )}
      </main>
    </PublicLayout>
  );
}

function TopicCard({ topic }) {
  return (
    <article className="topic-card">
      <img src={topic.image} alt="" />
      <div>
        <h2>{topic.title}</h2>
        <p>{topic.description}</p>
        <Link className="card-more" to={`/browse/raising-kids/${topic.slug}`}>
          Explore support <ArrowUpRight size={17} />
        </Link>
      </div>
    </article>
  );
}

function RaisingKidsPage() {
  return (
    <PublicLayout>
      <div className="category-nav">
        <div>
          {categories.map(({ title, href }) => (
            <Link key={title} to={href}>
              {title}
            </Link>
          ))}
        </div>
      </div>
      <main className="content-page page-width">
        <Breadcrumb current="Raising kids" />
        <span className="eyebrow">FAMILY AND PARENTING</span>
        <h1>Raising kids</h1>
        <p className="lead">
          Help when having a baby, as kids go through school and when parents
          separate.
        </p>
        <div className="topic-grid">
          {familyTopics.map((topic) => (
            <TopicCard key={topic.title} topic={topic} />
          ))}
        </div>
        <section className="help-callout" id="services">
          <div>
            <span className="eyebrow">WE'RE HERE TO HELP</span>
            <h2>Find the support that’s right for your family</h2>
            <p>
              Explore services and information from across Australia to help you
              and your family.
            </p>
          </div>
          <Link className="button button--dark" to="/browse">
            Browse services <ArrowRight size={17} />
          </Link>
        </section>
      </main>
    </PublicLayout>
  );
}

function FamilyTopicPage() {
  const { topic: topicSlug } = useParams();
  const topic = familyTopics.find(({ slug }) => slug === topicSlug);
  if (!topic) return <Navigate to="/browse/raising-kids" replace />;

  return (
    <PublicLayout>
      <div className="category-nav">
        <div>
          {categories.map(({ title, href }) => (
            <Link key={title} to={href}>
              {title}
            </Link>
          ))}
        </div>
      </div>
      <main className="content-page page-width">
        <Breadcrumb
          current={topic.title}
          parent={{ label: "Raising kids", to: "/browse/raising-kids" }}
        />
        <span className="eyebrow">FAMILY AND PARENTING</span>
        <h1>{topic.title}</h1>
        <p className="lead">{topic.description}</p>
        <div className="service-detail">
          <img src={topic.image} alt="" />
          <div>
            <h2>Support for your family</h2>
            <p>
              Browse services and information related to{" "}
              {topic.title.toLowerCase()}. You can also explore the other family
              support topics.
            </p>
            <Link className="button button--dark" to="/browse/raising-kids">
              All raising kids support <ArrowRight size={17} />
            </Link>
          </div>
        </div>
        <section
          className="related-topics"
          aria-labelledby="related-topics-title"
        >
          <h2 id="related-topics-title">More family support</h2>
          <div className="related-topic-links">
            {familyTopics
              .filter(({ slug }) => slug !== topic.slug)
              .map((relatedTopic) => (
                <Link
                  key={relatedTopic.slug}
                  to={`/browse/raising-kids/${relatedTopic.slug}`}
                >
                  {relatedTopic.title} <ArrowRight size={16} />
                </Link>
              ))}
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}

function ServicePage() {
  const { category: slug } = useParams();
  const category = categories.find((item) => item.href === `/browse/${slug}`);
  if (!category) return <Navigate to="/browse" replace />;
  if (slug === "raising-kids") return <RaisingKidsPage />;
  return (
    <PublicLayout>
      <div className="category-nav">
        <div>
          {categories.map(({ title, href }) => (
            <Link key={title} to={href}>
              {title}
            </Link>
          ))}
        </div>
      </div>
      <main className="content-page page-width">
        <Breadcrumb current={category.title} />
        <span className="eyebrow">AUS AID SERVICES</span>
        <h1>{category.title}</h1>
        <p className="lead">{category.description}</p>
        <div className="service-detail">
          <img src={category.image} alt="" />
          <div>
            <h2>Find support and information</h2>
            <p>
              Explore programs, services and practical information to help you
              with {category.title.toLowerCase()}.
            </p>
            <Link className="button button--dark" to="/browse">
              Explore services <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}

function AuthPage({ create = false, admin = false }) {
  const { user, signIn, register, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const destination =
    user?.role === "admin"
      ? "/admin/dashboard"
      : location.state?.from && location.state.from !== "/admin/dashboard"
        ? location.state.from
        : "/account";

  useEffect(() => {
    if (user) navigate(destination, { replace: true });
  }, [user, navigate, destination]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const next = create
        ? await register({
            fullName: form.get("fullName"),
            email: form.get("email"),
            phone: form.get("phone"),
            password: form.get("password"),
          })
        : await signIn(form.get("email"), form.get("password"));
      if (admin && next.role !== "admin") {
        await signOut();
        setError("Those details do not have administrator access.");
        return;
      }
      navigate(
        next.role === "admin"
          ? "/admin/dashboard"
          : location.state?.from && location.state.from !== "/admin/dashboard"
            ? location.state.from
            : "/account",
        {
          replace: true,
        },
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicLayout>
      <main className="auth-page">
        <div className="auth-card">
          <div className="auth-icon">
            <ShieldCheck size={23} />
          </div>
          <span className="eyebrow">
            {admin ? "ADMINISTRATOR ACCESS" : "YOUR MYGOV ACCOUNT"}
          </span>
          <h1>
            {create
              ? "Create your account"
              : admin
                ? "Admin sign in"
                : "Sign in"}
          </h1>
          <p className="auth-intro">
            {create
              ? "Create an account to find and manage the support that matters to you."
              : admin
                ? "Sign in to securely view registered user profiles."
                : "Sign in with your myGov Account to continue."}
          </p>
          <form onSubmit={handleSubmit} className="auth-form">
            {create && (
              <label>
                Full name
                <input
                  name="fullName"
                  autoComplete="name"
                  required
                  maxLength={100}
                  placeholder="Your full name"
                />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="you@example.com"
              />
            </label>
            {create && (
              <label>
                Phone number
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  placeholder="04xx xxx xxx"
                />
              </label>
            )}
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete={create ? "new-password" : "current-password"}
                required
                minLength={create ? 10 : 1}
                maxLength={128}
                placeholder={
                  create ? "At least 10 characters" : "Enter your password"
                }
              />
            </label>
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <button className="button button--dark auth-submit" disabled={busy}>
              {busy ? "Please wait…" : create ? "Create account" : "Sign in"}{" "}
              <ArrowRight size={17} />
            </button>
          </form>
          {!admin && (
            <p className="auth-switch">
              {create ? "Already have an account?" : "New to AusAid?"}{" "}
              <Link to={create ? "/sign-in" : "/create-account"}>
                {create ? "Sign in" : "Create account"}
              </Link>
            </p>
          )}
          {admin && (
            <p className="auth-switch">
              <Link to="/sign-in">Return to user sign in</Link>
            </p>
          )}
          {!create && !admin && (
            <p className="secure-note">
              <ShieldCheck size={15} /> Your password is encrypted and never
              shown to administrators.
            </p>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}

function AccountPage() {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  if (loading)
    return <div className="loading-screen">Loading your account…</div>;
  if (!user)
    return (
      <Navigate to="/sign-in" state={{ from: location.pathname }} replace />
    );
  if (user.role === "admin") return <Navigate to="/admin/dashboard" replace />;
  async function leave() {
    setError("");
    try {
      await signOut();
      navigate("/");
    } catch (signOutError) {
      setError(signOutError.message);
    }
  }
  return (
    <PublicLayout>
      <main className="content-page page-width account-page">
        <Breadcrumb current="My account" />
        <span className="eyebrow">YOUR AUSAID ACCOUNT</span>
        <h1>Welcome, {user.fullName.split(" ")[0]}</h1>
        <p className="lead">
          Your personal AusAid home. Manage your details and find support for
          your next step.
        </p>
        {error && (
          <div className="form-error account-error" role="alert">
            {error}
          </div>
        )}
        <div className="account-card">
          <div className="account-avatar">
            <UserRound size={25} />
          </div>
          <div>
            <h2>Your details</h2>
            <p>{user.fullName}</p>
            <p>{user.email}</p>
            {user.phone && <p>{user.phone}</p>}
          </div>
          <button className="text-button" onClick={leave}>
            Sign out
          </button>
        </div>
        <section className="account-next-steps" aria-labelledby="next-steps-title">
          <div>
            <span className="eyebrow">YOUR NEXT STEP</span>
            <h2 id="next-steps-title">Find support that fits your life</h2>
            <p>
              Explore services and information gathered to help you find the
              support you need.
            </p>
          </div>
          <Link className="button button--dark" to="/browse">
            Browse services <ArrowRight size={17} />
          </Link>
        </section>
      </main>
    </PublicLayout>
  );
}

function AdminPage() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading)
    return <div className="loading-screen">Loading your secure session…</div>;
  if (!user)
    return <Navigate to="/admin" state={{ from: location.pathname }} replace />;
  if (user.role !== "admin") return <Navigate to="/account" replace />;
  return <AdminDashboard />;
}

function AdminDashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [exportError, setExportError] = useState("");
  const [signOutError, setSignOutError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) { setError("Supabase is not configured. Add your VITE Supabase variables."); setLoading(false); return; }
    supabase.from('profiles').select('id, full_name, email, phone, role, created_at').eq('role', 'user').order('created_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (queryError) throw queryError;
        setUsers((data || []).map((profile) => ({ id: profile.id, fullName: profile.full_name, email: profile.email, phone: profile.phone, role: profile.role, createdAt: profile.created_at })));
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSignOut() {
    setSignOutError("");
    try {
      await signOut();
      navigate("/admin");
    } catch (requestError) {
      setSignOutError(requestError.message);
    }
  }

  const filtered = users.filter((entry) =>
    `${entry.fullName} ${entry.email} ${entry.phone || ""}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  async function downloadPdf() {
    setExportError("");
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(19);
      doc.text("AusAid user directory", 18, 22);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(
        `Generated ${new Date().toLocaleDateString("en-AU")} · ${filtered.length} user${filtered.length === 1 ? "" : "s"}`,
        18,
        30,
      );
      let y = 44;
      doc.setFont("helvetica", "bold");
      doc.text("Name", 18, y);
      doc.text("Email", 77, y);
      doc.text("Phone", 143, y);
      doc.text("Joined", 177, y);
      doc.setDrawColor(11, 72, 67);
      doc.line(18, y + 3, 192, y + 3);
      doc.setFont("helvetica", "normal");
      y += 11;
      filtered.forEach((entry) => {
        if (y > 275) {
          doc.addPage();
          y = 20;
        }
        doc.text(doc.splitTextToSize(entry.fullName, 54)[0] || "", 18, y);
        doc.text(doc.splitTextToSize(entry.email, 62)[0] || "", 77, y);
        doc.text(entry.phone || "—", 143, y);
        doc.text(new Date(entry.createdAt).toLocaleDateString("en-AU"), 177, y);
        y += 10;
      });
      doc.save("ausaid-user-directory.pdf");
    } catch (pdfError) {
      console.error("Unable to generate user directory PDF:", pdfError);
      setExportError("The PDF could not be generated. Please try again.");
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Brand />
        <div className="admin-side-label">WORKSPACE</div>
        <NavLink
          to="/admin/dashboard"
          className="admin-side-link admin-side-link--active"
        >
          <UserRound size={18} /> Users
        </NavLink>
        <div className="admin-side-bottom">
          <div className="admin-avatar">
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          <div className="admin-user-label">
            <strong>{user.fullName}</strong>
            <span>Administrator</span>
          </div>
          <button
            onClick={handleSignOut}
            className="icon-button"
            aria-label="Sign out"
          >
            <LogIn size={18} />
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>Admin</span>
            <ChevronRight size={15} />
            <strong>User directory</strong>
          </div>
          <Link to="/" className="admin-home-link">
            View website <ArrowUpRight size={16} />
          </Link>
        </header>
        <div className="admin-content">
          <div className="admin-heading">
            <div>
              <span className="eyebrow">ADMINISTRATOR HOME</span>
              <h1>Welcome back, {user.fullName.split(" ")[0]}</h1>
              <p>Manage registered profiles and review account activity.</p>
            </div>
            <button
              className="button button--dark"
              onClick={downloadPdf}
              disabled={!filtered.length}
            >
              <Download size={17} /> Export PDF
            </button>
          </div>
          {signOutError && (
            <div className="form-error" role="alert">
              {signOutError}
            </div>
          )}
          <div className="admin-stats">
            <div>
              <span>Total accounts</span>
              <strong>{users.length}</strong>
              <small>Registered profiles</small>
            </div>
            <div>
              <span>Showing</span>
              <strong>{filtered.length}</strong>
              <small>Matching search</small>
            </div>
            <div className="stats-note">
              <ShieldCheck size={18} />
              <p>
                Passwords are encrypted and never displayed or included in
                exports.
              </p>
            </div>
          </div>
          {exportError && (
            <div className="form-error export-error" role="alert">
              {exportError}
            </div>
          )}
          <section className="users-panel">
            <div className="users-panel-heading">
              <div>
                <h2>All users</h2>
                <p>Profile information only</p>
              </div>
              <label className="search-box search-box--compact">
                <Search size={17} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search users"
                  aria-label="Search users"
                />
              </label>
            </div>
            {error && <div className="form-error">{error}</div>}
            {loading ? (
              <div className="table-loading">Loading user profiles…</div>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Date joined</th>
                      <th aria-label="Action"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((entry) => (
                      <tr key={entry.id}>
                        <td>
                          <div className="table-user">
                            <span>
                              {entry.fullName.charAt(0).toUpperCase()}
                            </span>
                            <strong>{entry.fullName}</strong>
                          </div>
                        </td>
                        <td>{entry.email}</td>
                        <td>{entry.phone || "—"}</td>
                        <td>
                          {new Date(entry.createdAt).toLocaleDateString(
                            "en-AU",
                          )}
                        </td>
                        <td>
                          <button
                            className="view-button"
                            onClick={() => setSelected(entry)}
                          >
                            View details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!filtered.length && (
                  <div className="empty-state">
                    {users.length
                      ? "No users match your search."
                      : "No user accounts have been created yet."}
                  </div>
                )}
              </div>
            )}
          </section>
          <p className="admin-footer-note">
            <ShieldCheck size={15} /> Secure admin session · User passwords are
            not accessible to administrators
          </p>
        </div>
      </main>
      {selected && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setSelected(null)}
        >
          <section
            className="user-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="icon-button modal-close"
              aria-label="Close details"
              onClick={() => setSelected(null)}
            >
              <X size={20} />
            </button>
            <div className="user-modal-avatar">
              {selected.fullName.charAt(0).toUpperCase()}
            </div>
            <span className="eyebrow">USER PROFILE</span>
            <h2 id="modal-title">{selected.fullName}</h2>
            <dl>
              <div>
                <dt>Email address</dt>
                <dd>{selected.email}</dd>
              </div>
              <div>
                <dt>Phone number</dt>
                <dd>{selected.phone || "Not provided"}</dd>
              </div>
              <div>
                <dt>Account created</dt>
                <dd>{new Date(selected.createdAt).toLocaleString("en-AU")}</dd>
              </div>
            </dl>
            <p className="secure-note">
              <ShieldCheck size={15} /> Password information is securely stored
              and never accessible.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}

function NotFound() {
  return (
    <PublicLayout>
      <main className="not-found">
        <span className="eyebrow">PAGE NOT FOUND</span>
        <h1>We can’t find that page</h1>
        <p>It may have moved or the address may be incorrect.</p>
        <Link className="button button--dark" to="/">
          Go to home <ArrowRight size={17} />
        </Link>
      </main>
    </PublicLayout>
  );
}

function InformationPage({ page }) {
  const pages = {
    about: {
      title: "About AusAid",
      description:
        "AusAid brings service information together so you can explore support for different stages of life.",
    },
    help: {
      title: "Help using AusAid",
      description:
        "Browse services by category or search by keyword. Create an account to view your profile, or sign in to return to your account.",
    },
  };
  const content = pages[page];

  return (
    <PublicLayout>
      <main className="content-page page-width information-page">
        <Breadcrumb current={content.title} />
        <span className="eyebrow">AUSAID</span>
        <h1>{content.title}</h1>
        <p className="lead">{content.description}</p>
        <Link className="button button--dark" to="/browse">
          Browse services <ArrowRight size={17} />
        </Link>
      </main>
    </PublicLayout>
  );
}

function Application() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/browse" element={<BrowsePage />} />
          <Route
            path="/browse/raising-kids/:topic"
            element={<FamilyTopicPage />}
          />
          <Route path="/browse/:category" element={<ServicePage />} />
          <Route path="/about" element={<InformationPage page="about" />} />
          <Route path="/help" element={<InformationPage page="help" />} />
          <Route path="/sign-in" element={<AuthPage />} />
          <Route path="/create-account" element={<AuthPage create />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/admin" element={<AuthPage admin />} />
          <Route path="/admin/dashboard" element={<AdminPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default Application;
