import React, { useState } from 'react';
import {
  Search,
  ChevronUp,
  ChevronDown,
  Grid,
  List,
  FileText,
  Star
} from 'lucide-react';
import './Archive.css';

const Archive: React.FC = () => {
  const [activeTab, setActiveTab] = useState('제안서');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const tabs = ['제안서', '발표자료', '실적/성과', '증빙'];

  // Left Sidebar Filters Data
  const filterSections = [
    {
      title: '기관',
      items: [
        { label: '공공기관', count: 120 },
        { label: '지자체', count: 45 },
        { label: '민간기업', count: 12 }
      ]
    },
    {
      title: '사업유형',
      items: [
        { label: '온라인교육', count: 80 },
        { label: '오프라인교육', count: 30 },
        { label: '컨텐츠 제작', count: 15 },
        { label: '온라인+컨텐츠', count: 8 }
      ]
    },
    {
      title: '연도',
      items: [
        { label: '2024', count: 42 },
        { label: '2023', count: 85 },
        { label: '2022', count: 60 }
      ]
    },
    {
      title: '결과',
      items: [
        { label: '낙찰 (Win)', count: 80 },
        { label: '미낙찰 (Loss)', count: 20 }
      ]
    }
  ];

  // Dummy Asset Cards
  const assets = [
    {
      id: 1,
      badges: [
        { type: 'win', text: '낙찰', icon: <Star size={12} fill="currentColor" /> },
        { type: 'success', text: '검증됨' },
        { type: 'latest', text: '최신' }
      ],
      title: '2023년 교육행정정보시스템 나이스 구축 제안서',
      client: '교육부',
      year: '2023',
      format: 'PDF',
      tags: ['#교육', '#SI', '#대규모'],
      footer: '15회 재사용됨'
    },
    {
      id: 2,
      badges: [
        { type: 'latest', text: '최신' }
      ],
      title: 'AI 기반 학습 플랫폼 구축 사업 제안서',
      client: '서울시교육청',
      year: '2024',
      format: 'DOCX',
      tags: ['#AI', '#플랫폼', '#에듀테크'],
      footer: '5회 재사용됨'
    }
  ];

  return (
    <div className="archive-container">
      {/* 1. Left Sidebar Filter Panel */}
      <aside className="archive-sidebar">
        <div className="archive-header">
          <span className="filters-title">FILTERS</span>
          <button className="reset-filter-btn">초기화</button>
        </div>

        <div className="filter-list">
          {filterSections.map((section, idx) => (
            <div key={idx} className="filter-group">
              <div className="filter-group-header">
                <span className="filter-group-title">{section.title}</span>
                <ChevronUp size={16} />
              </div>
              <div className="filter-items">
                {section.items.map((item, i) => (
                  <label key={i} className="filter-item">
                    <div>
                      <input type="checkbox" />
                      {item.label}
                    </div>
                    <span className="filter-count">{item.count}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <main className="archive-main">
        {/* Top Header & Search Nav */}
        <div className="archive-topbar">
          <div className="archive-title-area">
            <span className="current-project-label">현재 프로젝트:</span>
            <select className="current-project-select">
              <option>전체 보기 (프로젝트 미선택)</option>
              <option>2024년 차세대 지능형 교통시스템 구축 사업</option>
            </select>
          </div>

          <div className="archive-search-nav">
            <div className="search-input-wrapper">
              <Search className="search-icon" size={18} />
              <input type="text" className="archive-search-input" placeholder="통합 검색" />
            </div>

            <div className="archive-tabs">
              {tabs.map(tab => (
                <div
                  key={tab}
                  className={`archive-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </div>
              ))}
            </div>

            <div className="archive-actions">
              <select className="sort-select">
                <option>최신순</option>
                <option>정확도순</option>
                <option>재사용순</option>
              </select>

              <div className="view-toggle">
                <button
                  className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid size={18} />
                </button>
                <button
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                >
                  <List size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Card Grid */}
        <div className="archive-content">
          <div className="asset-grid">
            {assets.map(asset => (
              <div key={asset.id} className="asset-card">
                <div className="asset-badges">
                  {asset.badges.map((badge, i) => (
                    <span key={i} className={`badge ${badge.type}`}>
                      {badge.icon} {badge.text}
                    </span>
                  ))}
                </div>

                <div className="asset-title-row">
                  <h3 className="asset-title">{asset.title}</h3>
                  <FileText className="asset-type-icon" size={20} />
                </div>

                <div className="asset-meta">
                  <span>{asset.client}</span>
                  <span>{asset.year}</span>
                  <span>{asset.format}</span>
                </div>

                <div className="asset-tags">
                  {asset.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>

                <div className="asset-footer">
                  {asset.footer}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Archive;