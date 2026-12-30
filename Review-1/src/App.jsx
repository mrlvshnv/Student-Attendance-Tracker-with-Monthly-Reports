import { useLayoutEffect, useState } from 'react'
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  ClipboardCheck,
  LayoutDashboard,
  ChartColumn,
  Users,
  ChevronDown,
  LogOut,
  ArrowRightLeft,
  School,
} from 'lucide-react'
import { AuthProvider, useAuth } from './AuthContext'
import { roster, sections, seedRecords } from './data/demo'
import { dateKey, saveRoll } from './attendance'
import { Dashboard, MarkPage, Reports, Directory, StudentPage, NotFound } from './Pages'

function Brand() {
  return (
    <span className="brand">
      <img width="36" height="36" src={import.meta.env.BASE_URL + 'mark.svg'} alt="" />
      Rollmark
    </span>
  )
}

function Login({ students, onSelect }) {
  const { setUser } = useAuth()
  const [role, setRole] = useState('Teacher')
  const [id, setId] = useState(students[2].id)
  const navigate = useNavigate()
  function signIn(e) {
    e.preventDefault()
    const student = students.find((s) => s.id === id)
    if (role === 'Student') onSelect(student.section)
    setUser(
      role === 'Student'
        ? { ...student, role }
        : { role, name: role === 'Admin' ? 'Dev Iyer' : 'Ananya Rao' }
    )
    navigate('/', { replace: true })
  }
  return (
    <main className="login">
      <form className="panel" onSubmit={signIn}>
        <Brand />
        <h1>Choose your account</h1>
        <p>Try Rollmark with a demo profile.</p>
        <label>
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option>Teacher</option>
            <option>Student</option>
            <option>Admin</option>
          </select>
        </label>
        {role === 'Student' && (
          <label>
            Student
            <select value={id} onChange={(e) => setId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {s.id}
                </option>
              ))}
            </select>
          </label>
        )}
        <button className="primary">Continue as {role}</button>
      </form>
    </main>
  )
}

function Shell({ context }) {
  const { user, setUser } = useAuth()
  const [menu, setMenu] = useState(false)
  if (!user) return <Navigate to="/login" replace />
  const student = user.role === 'Student'
  const links = [
    ['/', student ? 'My attendance' : 'Dashboard', LayoutDashboard],
    ['/mark-attendance', 'Mark attendance', ClipboardCheck],
    ['/reports', 'Reports', ChartColumn],
    ['/students', user.role === 'Admin' ? 'Classes' : 'Students', Users],
  ]
  return (
    <>
      <header>
        <div className="wrap topbar">
          <Link to="/">
            <Brand />
          </Link>
          <nav aria-label="Main">
            {links
              .filter(([path]) => !student || path === '/' || path === '/reports')
              .map(([path, title, Icon]) => (
                <NavLink key={path} to={path}>
                  <Icon size={18} />
                  {title}
                </NavLink>
              ))}
          </nav>
          <div
            className="profile"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setMenu(false)
            }}
          >
            <button
              className="profile-btn"
              aria-expanded={menu}
              aria-label={'Account menu, ' + user.name}
              onClick={() => setMenu(!menu)}
            >
              <span className="avatar">
                {user.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </span>
              <span>
                {user.name}
                <small>{user.role}</small>
              </span>
              <ChevronDown size={16} />
            </button>
            {menu && (
              <div className="menu panel">
                <span>
                  {user.name} · {user.role}
                </span>
                <Link to="/login" onClick={() => setMenu(false)}>
                  <ArrowRightLeft size={16} />
                  Switch account
                </Link>
                <button onClick={() => setUser(null)}>
                  <LogOut size={16} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="wrap body">
        <Outlet context={context} />
      </main>
      <footer className="wrap">
        Rollmark · PS-42 <span>Demo data · Changes reset on refresh</span>
      </footer>
    </>
  )
}

function Workspace() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  const [today] = useState(() => dateKey(new Date()))
  const [students] = useState(roster)
  const [records, setRecords] = useState(() => seedRecords(today))
  const [section, setSection] = useState(sections[0])
  const self = user?.role === 'Student'
  const group = students.filter((s) => (self ? s.id === user.id : s.section === section))
  const picker = !self && (
    <label className="picker">
      <School size={17} />
      <select aria-label="Class" value={section} onChange={(e) => setSection(e.target.value)}>
        {sections.map((s) => (
          <option key={s} value={s}>
            {s.replace('-', ' – ')}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  )
  function save(day, roll) {
    setRecords((previous) => saveRoll(previous, day, roll))
  }
  const context = { today, group, records, section, picker, self, save, students, setSection }
  const staff = (component) => (self ? <Navigate to="/" replace /> : component)
  return (
    <Routes>
      <Route path="/login" element={<Login students={students} onSelect={setSection} />} />
      <Route path="/" element={<Shell context={context} />}>
        <Route index element={self ? <StudentPage /> : <Dashboard />} />
        <Route path="mark-attendance" element={staff(<MarkPage />)} />
        <Route path="reports" element={<Reports key={section} />} />
        <Route path="students">
          <Route index element={staff(<Directory />)} />
          <Route path=":studentId" element={<StudentPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Workspace />
    </AuthProvider>
  )
}
