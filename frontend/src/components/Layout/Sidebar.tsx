import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderGit2,
  FileSearch,
  FileSignature,
  Users,
  SearchCode,
  Printer,
  Archive,
  UserCircle,
  Building2,
  LogOut
} from 'lucide-react';
import './Sidebar.css';

const Sidebar: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? "nav-item active" : "nav-item";

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon" style={{ backgroundColor: 'var(--color-secondary)' }}>M</span>
        <span className="logo-text">PROPOSAL ATELIER<br /><small style={{ fontSize: '0.6rem', color: '#888' }}>Instant Education...</small></span>
      </div>

      <div className="menu-label" style={{ fontSize: '0.75rem', color: '#888', padding: '0 1.5rem', marginBottom: '0.5rem', marginTop: '1rem', fontWeight: 600 }}>
        MENU
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={getNavLinkClass}>
          <LayoutDashboard size={20} />
          <span>대시보드</span>
        </NavLink>

        <NavLink to="/project" className={getNavLinkClass}>
          <FolderGit2 size={20} />
          <span>프로젝트 (입찰)</span>
        </NavLink>

        <NavLink to="/rfp" className={getNavLinkClass}>
          <FileSearch size={20} />
          <span>RFP 분석</span>
        </NavLink>

        <NavLink to="/draft" className={getNavLinkClass}>
          <FileSignature size={20} />
          <span>초안 생성</span>
        </NavLink>

        <NavLink to="/collab" className={getNavLinkClass}>
          <Users size={20} />
          <span>협업 편집</span>
        </NavLink>

        <NavLink to="/research" className={getNavLinkClass}>
          <SearchCode size={20} />
          <span>리서치 반영</span>
        </NavLink>

        <NavLink to="/submit" className={getNavLinkClass}>
          <Printer size={20} />
          <span>출력/제출</span>
        </NavLink>

        <NavLink to="/archive" className={getNavLinkClass}>
          <Archive size={20} />
          <span>입찰자산보관함</span>
        </NavLink>

        <NavLink to="/hr" className={getNavLinkClass}>
          <UserCircle size={20} />
          <span>직원이력관리</span>
        </NavLink>

        <NavLink to="/documents" className={getNavLinkClass}>
          <Building2 size={20} />
          <span>회사서류함</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user" style={{ display: 'flex', alignItems: 'center', padding: '1rem', gap: '0.75rem', borderTop: '1px solid #eee', marginBottom: '0.5rem' }}>
          <img src="https://ui-avatars.com/api/?name=PM&background=0D8ABC&color=fff&rounded=true" alt="User" style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>김관리 PM</div>
            <div style={{ fontSize: '0.7rem', color: '#888', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>demo@example.com</div>
          </div>
          <span style={{ fontSize: '0.6rem', padding: '0.2rem 0.4rem', backgroundColor: '#e2f0fe', color: '#0d6efd', borderRadius: '4px', fontWeight: 700 }}>PM</span>
        </div>

        <button className="nav-item" style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', padding: '0.75rem 1.5rem', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <LayoutDashboard size={18} />
          <span style={{ fontSize: '0.9rem' }}>Settings</span>
        </button>
        <button onClick={handleLogout} className="nav-item" style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', padding: '0.75rem 1.5rem', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <LogOut size={18} />
          <span style={{ fontSize: '0.9rem' }}>Log out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
