import { Link, Outlet, useLocation } from 'react-router-dom';
import ToastContainer from './ui/Toast';

const navItems = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/team-members', label: 'Team Members' },
  { path: '/ci-tickets', label: 'CI Tickets' },
  { path: '/components-manage', label: 'Components' },
  { path: '/settings/capacity', label: 'Capacity Settings' },
  { path: '/scenarios', label: 'Scenario Planner' },
  { path: '/categories', label: 'Categories' },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link to="/" className="flex items-center font-bold text-lg text-blue-600">
                Bandwidth Planner
              </Link>
              <div className="ml-10 flex items-center space-x-4">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      location.pathname.startsWith(item.path)
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  );
}
