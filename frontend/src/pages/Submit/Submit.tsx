import React, { useState } from 'react';
import {
    Info,
    CheckCircle2,
    Eye,
    RotateCcw,
    FileText,
    Save,
    ChevronRight
} from 'lucide-react';
import './Submit.css';

const Submit: React.FC = () => {
    const [activeStep, setActiveStep] = useState(1);

    const steps = [
        { num: 1, label: '산출물 선택' },
        { num: 2, label: '템플릿 선택' },
        { num: 3, label: '포함 범위' },
        { num: 4, label: '규정/형식 옵션' },
        { num: 5, label: '생성' }
    ];

    return (
        <div className="submit-container">
            {/* Header bar */}
            <header className="submit-header">
                <div className="submit-title">
                    <span>현재 입찰 건:</span>
                    <select className="project-select">
                        <option>2024년 차세대 지능형 교통시스템 구축 사업</option>
                        <option>스마트시티 통합 관제 플랫폼 개발</option>
                    </select>
                </div>

                <div className="header-actions">
                    <button className="action-btn primary">
                        <Save size={18} /> 출력 (문서 생성)
                    </button>
                    <button className="action-btn">제출 (패키징)</button>
                </div>
            </header>

            <div className="submit-layout">
                {/* Left Sidebar Wizard Nav */}
                <aside className="wizard-sidebar">
                    <h2 className="wizard-title">문서 생성 단계</h2>
                    <div className="wizard-steps">
                        {steps.map((step) => (
                            <div
                                key={step.num}
                                className={`wizard-step ${activeStep === step.num ? 'active' : ''}`}
                                onClick={() => setActiveStep(step.num)}
                            >
                                <span>
                                    <span className="step-number">{step.num}</span>
                                    {step.label}
                                </span>
                                {activeStep === step.num && <ChevronRight size={18} />}
                            </div>
                        ))}
                    </div>
                </aside>

                {/* Middle Content */}
                <main className="config-content">
                    <div className="config-card">
                        <h3 className="card-title">
                            <span className="step-number" style={{ fontWeight: 700, marginRight: '0.25rem' }}>1</span>
                            산출물 선택
                        </h3>

                        <div className="checkbox-group">
                            <label className="checkbox-label">
                                <input type="checkbox" defaultChecked /> DOCX (제출용)
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" defaultChecked /> PDF (제출용)
                            </label>
                            <label className="checkbox-label">
                                <input type="checkbox" /> PPTX (발표용)
                            </label>
                        </div>

                        <div className="file-naming-section">
                            <label className="input-label">파일명 규칙</label>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <input
                                    type="text"
                                    className="file-name-input"
                                    defaultValue="[2024년]_2024년 차세대 지능형 교통시스템 구축 사업_제안서_v1.0_20260308"
                                />
                                <button className="reset-btn" style={{ width: 'auto', padding: '0.5rem' }}>
                                    <RotateCcw size={16} />
                                </button>
                            </div>
                            <span className="file-name-rule">
                                자동 생성 규칙: [기관(연도)]_[사업명]_[제안서_버전]_[YYYYMMDD]
                            </span>
                        </div>
                    </div>

                    <div className="config-card">
                        <h3 className="card-title">
                            <span className="step-number" style={{ fontWeight: 700, marginRight: '0.25rem' }}>2</span>
                            템플릿 선택
                        </h3>

                        <div className="template-grid">
                            <div className="template-col">
                                <label className="input-label">DOCX 템플릿</label>
                                <select className="template-select" defaultValue="standard2024">
                                    <option value="standard2024">표준 제안서 템플릿 (2024)</option>
                                    <option value="compact">요약형 템플릿</option>
                                    <option value="custom">프로젝트 맞춤형 템플릿</option>
                                </select>
                                <div className="template-preview">
                                    <Eye size={18} /> 미리보기
                                </div>
                            </div>

                            <div className="template-col">
                                <label className="input-label">PPT 템플릿</label>
                                <select className="template-select" defaultValue="dark">
                                    <option value="standard">표준 발표자료 템플릿 (Light)</option>
                                    <option value="dark">표준 발표자료 템플릿 (Dark)</option>
                                </select>
                                <div className="template-preview">
                                    <Eye size={18} /> 미리보기
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                {/* Right Sidebar Inspection/Summary */}
                <aside className="summary-sidebar">
                    <div className="summary-card">
                        <div className="summary-card-header">
                            <Info size={20} /> 요약 및 검사
                        </div>

                        <div className="summary-card-content">
                            <div>
                                <div className="summary-section-title">선택된 산출물</div>
                                <div className="selected-item">
                                    <FileText size={16} color="#6c757d" /> 제안서 (DOCX)
                                </div>
                                <div className="selected-item">
                                    <FileText size={16} color="#dc3545" /> 제안서 (PDF)
                                </div>
                            </div>

                            <div>
                                <div className="summary-section-title">PRE-FLIGHT 검사</div>
                                <div className="inspection-box">
                                    <div className="inspection-status">
                                        <CheckCircle2 size={18} /> 검사 통과
                                    </div>
                                    <ul className="inspection-list">
                                        <li style={{ color: '#e67700' }}>만료 임박 서류가 있습니다: 법인인감증명서</li>
                                        <li style={{ color: '#e67700' }}>필수 서류가 누락되었습니다: 국세완납증명서</li>
                                    </ul>
                                </div>
                            </div>

                            <div className="summary-stats">
                                <span className="stat-label">포함 서류</span>
                                <span className="stat-value">2 개</span>
                            </div>
                            <div className="summary-stats">
                                <span className="stat-label">필수 단락 승인</span>
                                <span className="stat-value" style={{ color: '#0ca678' }}>완료</span>
                            </div>
                        </div>

                        <div className="summary-card-footer">
                            <button className="generate-btn">문서 생성하기</button>
                            <button className="reset-btn">
                                <RotateCcw size={16} /> 설정 저장 (프리셋)
                            </button>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Submit;
