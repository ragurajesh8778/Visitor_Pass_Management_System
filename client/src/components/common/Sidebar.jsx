import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  UserPlus,
  LogIn,
  LogOut,
  History,
  FileBarChart,
  Activity,
  ClipboardList,
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const role = user?.role;

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/employees', label: 'Employees', icon: UserCheck },
    { to: '/admin/users', label: 'User Accounts', icon: Users },
    { to: '/admin/reports', label: 'Reports', icon: FileBarChart },
    { to: '/admin/activities', label: 'Activity Logs', icon: Activity },
  ];

  const receptionistLinks = [
    { to: '/receptionist/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/receptionist/register-visitor', label: 'Register Visitor', icon: UserPlus },
    { to: '/receptionist/check-in', label: 'Check-In', icon: LogIn },
    { to: '/receptionist/check-out', label: 'Check-Out', icon: LogOut },
    { to: '/receptionist/history', label: 'Visitor History', icon: History },
  ];

  const employeeLinks = [
    { to: '/employee/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/employee/requests', label: 'Visitor Requests', icon: ClipboardList },
  ];

  const links =
    role === 'admin'
      ? adminLinks
      : role === 'receptionist'
      ? receptionistLinks
      : employeeLinks;

  return (
    <aside className="w-64 flex-shrink-0 border-r border-slate-800 bg-slate-900/60 p-4">
      <div className="mb-4 px-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {role} Workspace
        </p>
      </div>
      <nav className="flex flex-col gap-1.5">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
