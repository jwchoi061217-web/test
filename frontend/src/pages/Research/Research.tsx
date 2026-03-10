import React, { useState } from 'react';
import {
    Search,
    FileText,
    FileCheck,
    Upload,
    Filter,
    Wand2,
    Check,
    FileJson
} from 'lucide-react';
import './Research.css';

const Research: React.FC = () => {
    const [activeTab, setActiveTab] = useState('전체');

    return (
        <div className="research-container">
            {/* 1. Left Sidebar: Source Management */}
            <aside className="research-sidebar">
                <div className="sidebar-header">
                    <h2 className="sidebar-title">소스 관리</h2>
                    <p className="sidebar-subtitle">프로젝트에 등록된 참고자료</p>
                </div>

                <div className="source-tabs">
                    {['전체', '팀', '파일'].map(tab => (
                        <div
                            key={tab}
                            className={`source-tab ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </div>
                    ))}
                </div>

                <div className="source-list">
                    <button className="upload-btn">
                        <Upload size={16} />
                        새 소스 업로드
                    </button>

                    {/* Dummy Data */}
                    <div className="source-item">
                        <div className="source-icon pdf">
                            <FileText size={24} />
                        </div>
                        <div className="source-info">
                            <h3 className="source-name">자사 보유 기술 명세서.pdf</h3>
                            <p className="source-meta">2025.02.28 • FILE</p>
                        </div>
                    </div>

                    <div className="source-item">
                        <div className="source-icon word">
                            <FileCheck size={24} />
                        </div>
                        <div className="source-info">
                            <h3 className="source-name">경쟁사 분석 자료_v2.docx</h3>
                            <p className="source-meta">2025.03.01 • DRIVE</p>
                        </div>
                    </div>

                    <div className="source-item">
                        <div className="source-icon text">
                            <FileJson size={24} />
                        </div>
                        <div className="source-info">
                            <h3 className="source-name">CEO 신년사 인터뷰 스크립트</h3>
                            <p className="source-meta">2025.01.15 • TEXT</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* 2. Middle Main: Web Research */}
            <main className="research-main">
                <div className="main-header">
                    <h1 className="main-title">웹 리서치</h1>

                    <div className="search-container">
                        <div className="search-bar-wrapper">
                            <Search className="search-icon" size={20} />
                            <input
                                type="text"
                                className="search-input"
                                placeholder="예: 생성형 AI 교육 시장 동향, 산업안전교육 규제 변화"
                            />
                        </div>

                        <div className="filter-bar">
                            <button className="filter-btn text-muted" style={{ border: 'none', background: 'transparent', paddingLeft: 0 }}>
                                <Filter size={16} /> 필터
                            </button>
                            <button className="filter-btn">최신순</button>
                            <button className="filter-btn">관련도순</button>
                            <button className="filter-btn active">뉴스</button>
                            <button className="filter-btn">보고서</button>
                            <button className="filter-btn">블로그</button>
                            <button className="filter-btn">지난 1년</button>
                        </div>
                    </div>
                </div>

                <div className="empty-state">
                    <Search className="empty-icon" size={48} />
                    <h3 className="empty-title">키워드로 리서치 시작하기</h3>
                    <p className="empty-text">
                        관심 있는 주제나 키워드를 입력하면, AI가 신뢰할 수 있는 웹 소스를 찾아드립니다.
                    </p>
                </div>
            </main>

            {/* 3. Right Sidebar: Draft Application */}
            <aside className="draft-sidebar">
                <div className="draft-header">
                    <Wand2 className="draft-header-icon" size={24} />
                    <div>
                        <h2 className="draft-title">초고 반영</h2>
                        <p className="draft-subtitle">선택된 소스를 기반으로 초고를 작성합니다.</p>
                    </div>
                </div>

                <div className="draft-content">
                    <div className="draft-empty-icon">
                        <Check size={24} />
                    </div>
                    <h3 className="draft-empty-title">선택된 소스 없음</h3>
                    <p className="draft-empty-text">
                        왼쪽 리스트에서 초고에 반영할 웹 소스를 체크해주세요.
                    </p>
                </div>

                <div className="draft-footer">
                    <button className="apply-btn">
                        <Wand2 size={18} />
                        선택 소스로 초고 작성
                    </button>
                </div>
            </aside>
        </div>
    );
};

export default Research;
