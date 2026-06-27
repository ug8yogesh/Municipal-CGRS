import { NavLink } from "react-router-dom";

function Sidebar({ role }) {
  const linksByRole = {
    citizen: [
      { label: "Dashboard", path: "/citizen/dashboard" }
    ],
    admin: [
      { label: "Dashboard", path: "/admin/dashboard" }
    ],
    officer: [
      { label: "Dashboard", path: "/officer/dashboard" }
    ],
    department_head: [
      { label: "Dashboard", path: "/department-head/dashboard" }
    ]
  };

  const links = linksByRole[role] || [];

  return (
    <aside className="sidebar">
      <h2>CGRS Portal</h2>
      <p className="helper-text">Role: {role?.replace("_", " ")}</p>

      <div className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </div>
    </aside>
  );
}

export default Sidebar;