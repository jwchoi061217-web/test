import React, { useState } from 'react';
import { Upload, FileText, Search, CheckCircle, ChevronRight, Play } from 'lucide-react';
import './Draft.css';

const STEPS = [
  { id: 1, title: 'RFP 분석', icon: Upload },
  { id: 2, title: '단락 작성 및 담당자 지정', icon: FileText },
  { id: 3, title: '근거 자료 서치 (AI)', icon: Search },
  { id: 4, title: '최종 검수 및 마무리', icon: CheckCircle }
];

const Draft: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(2); // 데모 목적으로 단계 2 기본 활성화

  return (
    <div className="draft-container">
      <header className="draft-header">
        <div>
          <h1 className="page-title">한국정보화진흥원 빅데이터 플랫폼 구축 제안서</h1>
          <p className="page-subtitle">작성 워크플로우 - 단계별로 진행하세요.</p>
        </div>
        <div className="workflow-actions">
          <button className="btn-secondary" disabled={currentStep <= 1} onClick={() => setCurrentStep(prev => prev - 1)}>
            이전 단계
          </button>
          <button className="btn-primary flex-center" disabled={currentStep >= 4} onClick={() => setCurrentStep(prev => prev + 1)}>
            다음 단계 <ChevronRight size={16} />
          </button>
        </div>
      </header>

      {/* Stepper */}
      <div className="stepper-wrapper">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          
          return (
            <div key={step.id} className={\step-item \ \\}>
              <div className="step-circle">
                {isCompleted ? <CheckCircle size={20} /> : <Icon size={20} />}
              </div>
              <div className="step-title">{step.title}</div>
              {idx < STEPS.length - 1 && <div className="step-line"></div>}
            </div>
          );
        })}
      </div>

      {/* Step Content Area */}
      <div className="step-content-card">
        {currentStep === 1 && (
          <div className="step-pane justify-center align-center">
            <Upload size={48} color="var(--color-primary)" className="mb-4" />
            <h2>RFP(제안요청서) PDF를 업로드하세요</h2>
            <p className="text-muted">AI가 핵심 요구사항과 목차를 자동 추출합니다.</p>
            <button className="btn-primary mt-4 flex-center gap-2">
              <Play size={16} fill="white"/> 분석 시작하기
            </button>
          </div>
        )}

        {currentStep === 2 && (
          <div className="step-pane">
            <div className="section-header">
              <h2>제안서 목차 및 단락별 PL(담당자) 지정</h2>
              <button className="btn-secondary flex-center gap-2">
                <Play size={14} fill="currentColor"/> 전체 AI 초안 생성
              </button>
            </div>
            
            <div className="sections-list">
              {/* Example Section 1 */}
              <div className="section-card">
                <div className="section-card-header">
                  <h3>1. 제안 개요 및 배경</h3>
                  <div className="pl-assign-wrap">
                    <label>담당 PL:</label>
                    <select className="pl-select" defaultValue="pm">
                      <option value="pm">홍길동 (PM / 본인)</option>
                      <option value="pl1">김철수 (PL)</option>
                      <option value="pl2">이영희 (PL)</option>
                    </select>
                  </div>
                </div>
                <textarea 
                  className="section-editor" 
                  defaultValue="본 제안은 빅데이터 플랫폼 구축을 통해..."
                  rows={4}
                />
                <div className="section-card-footer">
                  <span className="status-badge working">작성 중</span>
                  <button className="btn-outline-primary flex-center gap-2">
                    <Search size={14}/> AI 내용 보강 요청
                  </button>
                </div>
              </div>

              {/* Example Section 2 */}
              <div className="section-card">
                <div className="section-card-header">
                  <h3>2. 시스템 아키텍처 구현 방안</h3>
                  <div className="pl-assign-wrap">
                    <label>담당 PL:</label>
                    <select className="pl-select" defaultValue="pl1">
                      <option value="pm">홍길동 (PM)</option>
                      <option value="pl1">김철수 (PL)</option>
                      <option value="pl2">이영희 (PL)</option>
                    </select>
                  </div>
                </div>
                <textarea 
                  className="section-editor" 
                  defaultValue=""
                  placeholder="담당자가 내용을 작성하게 됩니다..."
                  rows={4}
                />
                <div className="section-card-footer">
                  <span className="status-badge pending">대기 중</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="step-pane notebook-layout">
            <div className="left-panel">
              <h2>작성 중인 문서</h2>
              <textarea 
                  className="section-editor full-height" 
                  defaultValue="본 제안은 빅데이터 플랫폼 구축을 통해 데이터를 확장성 있게 수집하고 분석할 수 있는 기반을..."
              />
            </div>
            <div className="right-panel">
              <div className="notebook-header">
                <h3>NotebookLM AI 서치</h3>
              </div>
              <div className="search-box">
                <input type="text" placeholder="사내 이력 또는 레퍼런스 검색어를 입력하세요" className="search-input" />
                <button className="btn-primary search-btn"><Search size={18} /></button>
              </div>
              <div className="search-results">
                <div className="result-card">
                  <h4>[근거자료] 2024년 A 공사 빅데이터 구축 레퍼런스</h4>
                  <p>...하둡 에코시스템을 활용한 대용량 분산 처리 아키텍처를 도입하여 기존 대비 처리 속도를 3배 이상 향상시킨 경험이 당사에 존재합니다...</p>
                  <button className="btn-text-primary text-sm mt-2 flex-center gap-1">
                    <Play size={12} fill="currentColor"/> 본문에 삽입
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="step-pane justify-center align-center">
            <CheckCircle size={48} color="#10b981" className="mb-4" />
            <h2>모든 단락의 작성이 완료되었습니다.</h2>
            <p className="text-muted mb-6">PM 최종 승인 후 PDF 다운로드 및 아카이빙을 진행할 수 있습니다.</p>
            <div className="flex-center gap-4">
              <button className="btn-primary flex-center gap-2">
                <Play size={16} fill="white"/> 최종 병합 및 다운로드
              </button>
              <button className="btn-secondary">프로젝트 종료(아카이브)</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Draft;