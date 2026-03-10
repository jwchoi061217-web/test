import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layout
import MainLayout from './components/Layout/MainLayout';

// Pages
import Login from './pages/Auth/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Draft from './pages/Draft/Draft';
import HR from './pages/HR/HR';
import DocumentBox from './pages/DocumentBox/DocumentBox';
import Archive from './pages/Archive/Archive';

// New Pages
import Research from './pages/Research/Research';
import Submit from './pages/Submit/Submit';

// Placeholder Pages (Temporary)
const PlaceholderPage = ({ title }: { title: string }) => (
  <div style={{ padding: '2rem' }}>
    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>{title}</h1>
    <p>이 페이지는 개발 중입니다.</p>
  </div>
);

const App: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />

                <Route path="/" element={<MainLayout />}>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    
                    {/* Dashboard & Overview */}
                    <Route path="dashboard" element={<Dashboard />} />
                    
                    {/* Project & Strategy (Placeholders for now) */}
                    <Route path="project" element={<PlaceholderPage title="프로젝트 (입찰)" />} />
                    <Route path="rfp" element={<PlaceholderPage title="RFP 분석" />} />
                    <Route path="draft" element={<Draft />} />
                    <Route path="collab" element={<PlaceholderPage title="협업 편집" />} />
                    
                    {/* New Core Features */}
                    <Route path="research" element={<Research />} />
                    <Route path="submit" element={<Submit />} />
                    
                    {/* Archives & Management */}
                    <Route path="archive" element={<Archive />} />
                    <Route path="hr" element={<HR />} />
                    <Route path="documents" element={<DocumentBox />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
};

export default App;
