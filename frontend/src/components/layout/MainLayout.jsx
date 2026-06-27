import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { useAuth } from "../../context/AuthContext";

function MainLayout({ title, children }) {
  const { userData } = useAuth();
  const role = userData?.user?.role;

  return (
    <div className="dashboard-shell">
      <Sidebar role={role} />

      <main className="main-area">
        <Navbar />
        <div className="card panel-card">
          <h1 style={{ marginTop: 0 }}>{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}

export default MainLayout;