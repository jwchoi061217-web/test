import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import './MainLayout.css';

const MainLayout: React.FC = () => {
    return (
        <div className="layout-container">
            <Sidebar />
            <main className="main-content">
                <header className="top-header">
                    {/* Header content like User Profile / Notifications can go here */}
                    <div className="user-info">
                        <span className="user-role badge-pm">PM</span>
                        <span className="user-name">홍길동 (관리자)</span>
                    </div>
                </header>
                <div className="content-wrapper">
                    <Outlet /> {/* Renders the matching child route */}
                </div>
            </main>
        </div>
    );
};

export default MainLayout;
