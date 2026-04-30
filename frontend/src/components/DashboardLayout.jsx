import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const pageTitles = {
  '/admin': 'Dashboard',
  '/admin/students': 'Manage Students',
  '/admin/companies': 'Manage Companies',
  '/admin/jobs': 'Manage Jobs',
  '/admin/applications': 'Applications',
  '/admin/placements': 'Placements',
  '/student': 'Dashboard',
  '/student/profile': 'My Profile',
  '/student/jobs': 'Browse Jobs',
  '/student/applications': 'My Applications',
  '/student/placement': 'Placement Result',
};

const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const pageTitle = pageTitles[location.pathname] || 'PlacePro';

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-[#060c18] overflow-hidden">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div
        className="flex-1 flex flex-col overflow-hidden transition-all duration-300"
        style={{ marginLeft: collapsed ? '72px' : '248px' }}
      >
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} pageTitle={pageTitle} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
