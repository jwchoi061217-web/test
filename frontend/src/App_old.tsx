import { useState, useEffect, useRef } from 'react';
import './App.css';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { Users, Paperclip, X, Download, CheckCircle, UploadCloud, FileText, LayoutDashboard, Folder, Cpu, Settings } from 'lucide-react';

// 가상의 사내 증빙 서류 DB (스마트 서류함 로드용)
const MOCK_COMPANY_DOCS = [
  { id: 1, name: "소프트웨어 사업자 신고 확인서", type: "PDF", status: "준비완료" },
  { id: 2, name: "지방세 및 국세 완납증명서", type: "PDF", status: "준비완료" },
  { id: 3, name: "중소기업 확인서", type: "PDF", status: "준비완료" },
  { id: 4, name: "정보보안 관리체계(ISMS) 인증서", type: "PDF", status: "준비완료" },
  { id: 5, name: "직접생산증명서 (정보시스템개발서비스)", type: "PDF", status: "준비완료" },
];

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [result, setResult] = useState<any>(null);

  // 에디터 및 서류함 상태
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [draftContent, setDraftContent] = useState<string | null>(null);
  const [showSmartDrawer, setShowSmartDrawer] = useState(false);

  // 글로벌 네비게이션 탭 (제안서 작성 vs. 사내 자산 관리)
  const [activeTab, setActiveTab] = useState<'proposal' | 'admin'>('proposal');

  // (Admin) 업로드용 사내 지식 에셋 파일
  const [assetFile, setAssetFile] = useState<File | null>(null);
  const [isAssetUploading, setIsAssetUploading] = useState(false);

  // Yjs 상태 (협업 에디터용)
  const ydocRef = useRef<Y.Doc | null>(null);
  const providerRef = useRef<WebsocketProvider | null>(null);
  const [connectedUsers, setConnectedUsers] = useState<any[]>([]);

  useEffect(() => {
    if (draftContent !== null && !ydocRef.current) {
      // 1. Yjs 문서 생성
      ydocRef.current = new Y.Doc();

      // 2. 파이썬 웹소켓 중계 서버에 연결
      const wsUrl = "ws://127.0.0.1:8000/ws/editor";
      providerRef.current = new WebsocketProvider(wsUrl, "proposal-room", ydocRef.current);

      const ytext = ydocRef.current.getText('draft');

      // 3. Awareness: 접속한 사용자 정보 동기화
      providerRef.current.awareness.on('change', () => {
        const states = Array.from(providerRef.current!.awareness.getStates().values());
        setConnectedUsers(states);
      });

      const randomId = Math.floor(Math.random() * 1000);
      const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16);
      providerRef.current.awareness.setLocalStateField('user', {
        name: `PM_${randomId}`,
        color: randomColor
      });

      // 4. 텍스트 이벤트 감지 (원격 사용자 변경 시)
      ytext.observe(() => {
        setDraftContent(ytext.toString());
      });

      // 5. 방장 역할(초기 값 셋업): 빈 텍스트면 초기 초안 삽입
      if (ytext.toString() === "") {
        ytext.insert(0, draftContent);
      }
    }
  }, [draftContent]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    setDraftContent(newVal);

    if (ydocRef.current) {
      const ytext = ydocRef.current.getText('draft');
      if (ytext.toString() !== newVal) {
        // 간이 단방향 동기화 처리
        ytext.delete(0, ytext.length);
        ytext.insert(0, newVal);
      }
    }
  };

  const handleExportPPT = async () => {
    if (!draftContent) return;
    setIsExporting(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/v1/export-ppt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftContent: draftContent }),
      });
      if (!response.ok) throw new Error("PPT 문서 생성에 실패했습니다.");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = "모두의제안마스터_초안.pptx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setParsing(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/v1/parse-rfp", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("파싱 요청 실패");
      }

      const data = await response.json();
      setResult(data);
      // 분석 결과 리셋 시 에디터 상태도 리셋
      setDraftContent(null);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setParsing(false);
    }
  };

  const handleAssetFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAssetFile(e.target.files[0]);
    }
  };

  const handleAssetUpload = async () => {
    if (!assetFile) return;
    setIsAssetUploading(true);

    const formData = new FormData();
    formData.append("file", assetFile);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/v1/upload-resume", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("사내 이력서/자산 업로드 실패");
      }

      const data = await response.json();
      alert(`[업로드 성공] AI 요약: ${data.data?.indexed_data?.name}님의 이력이 추가되었습니다.\n(Pinecone 상태: ${data.data?.pinecone_status})`);
      setAssetFile(null);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsAssetUploading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800 font-sans overflow-hidden">
      {/* Left Sidebar */}
      <aside className="w-64 bg-(--color-brand-primary) text-white flex flex-col justify-between shrink-0 shadow-lg z-10">
        <div>
          <div className="p-6 flex items-center gap-3 mb-4">
            <span className="text-(--color-brand-secondary) text-2xl">▶</span>
            <h1 className="text-xl font-bold tracking-wide">Proposal Master</h1>
          </div>
          <nav className="px-3 flex flex-col gap-1">
            <button
              onClick={() => setActiveTab('proposal')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm ${activeTab === 'proposal' ? 'bg-white/10 text-white font-semibold' : 'text-gray-300 hover:bg-white/5 hover:text-white'}`}
            >
              <LayoutDashboard size={18} /> 대시보드
            </button>
            <button className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors text-sm text-left">
              <Folder size={18} /> 프로젝트
            </button>
            <button className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors text-sm text-left">
              <Cpu size={18} /> AI 모델
            </button>
            <button className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors text-sm text-left">
              <FileText size={18} /> 문서
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm text-left ${activeTab === 'admin' ? 'bg-white/10 text-white font-semibold' : 'text-gray-300 hover:bg-white/5 hover:text-white'}`}
            >
              <Settings size={18} /> 설정
            </button>
          </nav>
        </div>
        <div className="p-6 text-xs text-gray-400 border-t border-white/10">
          Proposal Master MVP
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 relative">
        <div className="max-w-6xl mx-auto">
          {/* 제안서 작성 탭 뷰 */}
          {activeTab === 'proposal' && (
            <>
              {/* 업로드 섹션 */}
              <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-8">
                <h2 className="text-xl font-bold mb-2 text-gray-900">RFP (제안요청서) 파일 분석</h2>
                <p className="text-gray-500 mb-6 text-sm">입찰 공고에 올라온 RFP 문서를 업로드하여 요구사항 배점 기준 등을 추출하세요.</p>

                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                  {/* 통합된 파일 인풋 UI */}
                  <div className="flex-1 flex items-center border border-gray-200 rounded-full bg-white overflow-hidden max-w-2xl px-1 py-1">
                    <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm px-6 py-2 rounded-full transition-colors whitespace-nowrap">
                      파일 선택
                      <input
                        type="file"
                        accept=".pdf,.hwp,.docx"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <span className="text-sm text-gray-400 px-4 truncate">
                      {file ? file.name : "파일이 선택되지 않았습니다."}
                    </span>
                  </div>

                  <button
                    onClick={handleUpload}
                    disabled={!file || parsing}
                    className={`px-8 py-3 rounded-full font-bold transition-all whitespace-nowrap flex items-center gap-2 ${!file || parsing ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-(--color-brand-secondary) text-(--color-brand-primary) hover:brightness-95 shadow-sm'
                      }`}
                  >
                    {parsing ? '분석 중...' : '자동 파싱 시작 ▶'}
                  </button>
                </div>
              </section>

              {/* 결과 뷰 섹션 */}
              {result && (
                <>
                  <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                    <h3 className="text-lg font-bold mb-6 text-gray-900">분석 결과 요약</h3>

                    {/* 모의 탭 헤더 */}
                    <div className="flex gap-6 border-b border-gray-200 mb-6 text-sm font-semibold">
                      <div className="pb-3 border-b-2 border-gray-900 text-gray-900 cursor-pointer">Summary</div>
                      <div className="pb-3 text-gray-400 hover:text-gray-600 cursor-pointer">Requirements</div>
                      <div className="pb-3 text-gray-400 hover:text-gray-600 cursor-pointer">Scoring Criteria</div>
                      <div className="pb-3 text-gray-400 hover:text-gray-600 cursor-pointer">Ensemble 편집을 위해 다른 AI 모델을 제안</div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                      <div className="border border-gray-200 p-6 rounded-xl bg-white shadow-sm">
                        <h4 className="font-bold text-gray-800 mb-4">필수 요구사항</h4>
                        {/* 경고 스타일 알림창 */}
                        <div className="bg-orange-50 border border-orange-200 rounded p-3 flex gap-2 items-start text-sm text-orange-800">
                          <span className="text-orange-500 mt-0.5">⚠️</span>
                          <div>
                            <span className="font-bold">(AI 분석 요약)</span> 주요 요구사항 추출 모델링 결과
                            {result.parsed_data.requirements.length > 0 ? (
                              <ul className="list-disc pl-5 mt-2 text-sm text-gray-600">
                                {result.parsed_data.requirements.map((req: string, idx: number) => (
                                  <li key={idx}>{req}</li>
                                ))}
                              </ul>
                            ) : (
                              <div className="mt-1 opacity-80">추출 내용이 없습니다.</div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="border border-gray-200 p-6 rounded-xl bg-white shadow-sm">
                        <h4 className="font-bold text-gray-800 mb-4">배점 기준표</h4>
                        {result.parsed_data.scoring_table && Object.keys(result.parsed_data.scoring_table).length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-600">
                              <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                                <tr>
                                  <th scope="col" className="px-4 py-3 font-semibold">Criteria</th>
                                  <th scope="col" className="px-4 py-3 font-semibold text-center w-24">Weighted</th>
                                  <th scope="col" className="px-4 py-3 font-semibold w-32">Progress</th>
                                </tr>
                              </thead>
                              <tbody>
                                {Object.entries(result.parsed_data.scoring_table).map(([key, value]) => (
                                  <tr key={key} className="border-b border-gray-100 hover:bg-gray-50/50">
                                    <td className="px-4 py-3 font-medium text-gray-800">{key}</td>
                                    <td className="px-4 py-3 text-center">{String(value)}</td>
                                    <td className="px-4 py-3">
                                      <div className="w-full bg-gray-200 rounded-full h-1.5 flex items-center justify-between gap-2">
                                        <div className="bg-gray-600 h-1.5 rounded-full" style={{ width: '80%' }}></div>
                                        <span className="text-xs text-gray-400 block -mt-3.5 ml-8 absolute">80%</span>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-500 mt-4 italic">추출된 배점표 데이터가 없습니다.</div>
                        )}
                      </div>
                    </div>

                    {/* 감점 요인 섹션 추가 */}
                    {result.parsed_data.penalty_factors && result.parsed_data.penalty_factors.length > 0 && (
                      <div className="mt-6 border border-red-200 p-4 rounded-lg bg-red-50">
                        <h4 className="font-bold text-red-700">감점 요인 (주의표시)</h4>
                        <ul className="list-disc pl-5 mt-2 text-sm text-red-600">
                          {result.parsed_data.penalty_factors.map((factor: string, idx: number) => (
                            <li key={idx}>{factor}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* AI 추천 자산 (RAG 결과) 섹션 추가 */}
                    {(result.parsed_data.similar_proposals?.length > 0 || result.parsed_data.matched_personnel?.length > 0) && (
                      <div className="mt-8 border-t border-gray-200 pt-6">
                        <h3 className="text-lg font-bold mb-4 text-(--color-brand-primary)">AI 추천 사내 지식 자산 (RAG 매칭)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* 유사 제안서 */}
                          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                            <h4 className="font-bold text-blue-800 flex items-center gap-2">📄 유사 과거 제안서 추천</h4>
                            <ul className="mt-3 space-y-2">
                              {result.parsed_data.similar_proposals?.map((item: any, idx: number) => (
                                <li key={idx} className="bg-white p-2 rounded shadow-sm text-sm border border-blue-50">
                                  <div className="font-semibold text-gray-800">{item.content}</div>
                                  <div className="text-xs text-blue-600 mt-1">유사도: {Math.round(item.score * 100)}%</div>
                                </li>
                              ))}
                              {(!result.parsed_data.similar_proposals || result.parsed_data.similar_proposals.length === 0) && (
                                <li className="text-sm text-gray-500 italic">추천 항목 없음</li>
                              )}
                            </ul>
                          </div>

                          {/* 투입 가능 인력 */}
                          <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                            <h4 className="font-bold text-green-800 flex items-center gap-2">🧑‍💼 RFP 매칭 추천 인력</h4>
                            <ul className="mt-3 space-y-2">
                              {result.parsed_data.matched_personnel?.map((item: any, idx: number) => (
                                <li key={idx} className="bg-white p-2 rounded shadow-sm text-sm border border-green-50">
                                  <div className="font-semibold text-gray-800">{item.content}</div>
                                  <div className="text-xs text-green-600 mt-1">적합도: {Math.round(item.score * 100)}%</div>
                                </li>
                              ))}
                              {(!result.parsed_data.matched_personnel || result.parsed_data.matched_personnel.length === 0) && (
                                <li className="text-sm text-gray-500 italic">매칭 인력 없음</li>
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                  {/* 에디터 전환 / AI 초안 생성 기능 (Mockup) */}
                  <div className="mt-10 border-t border-gray-200 pt-8 flex flex-col items-center">
                    {!draftContent && !isGenerating && (
                      <button
                        onClick={() => {
                          setIsGenerating(true);
                          setTimeout(() => {
                            setDraftContent(
                              "# 제안 개요\n\n본 제안서는 귀사의 [프로젝트명]을 성공적으로 수행하기 위한 아키텍처 및 추진 계획을 담고 있습니다.\n\n## 1. 추진 배경 및 목표\n...\n\n## 2. 제안 시스템 아키텍처\n- React.js 기반 프론트엔드 개발\n- FastAPI 중심의 고성능 마이크로서비스 백엔드 구축\n- AWS 퍼블릭 클라우드 인프라 활용 (Auto Scaling, RDS 적용)\n\n## 3. 사업 관리 방안\n...\n\n(본 초안은 AI 멀티 앙상블 체인에 의해 초벌 작성되었습니다. 에디터에서 내용을 직접 수정하세요.)"
                            );
                            setIsGenerating(false);
                          }, 2500);
                        }}
                        className="px-8 py-3 bg-(--color-brand-primary) text-white font-bold rounded-lg shadow-lg hover:bg-blue-900 transition-all flex items-center justify-center gap-2"
                      >
                        <span className="text-xl">✨</span> AI 제안서 초안 자동 작성 (에디터 열기)
                      </button>
                    )}
                    {isGenerating && (
                      <div className="flex flex-col items-center gap-4 text-gray-500 my-8">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-(--color-brand-primary)"></div>
                        <p>AI 앙상블 체인이 지식 자산을 바탕으로 논리적인 초안을 생성하고 있습니다...</p>
                      </div>
                    )}
                  </div>

                  {/* Draft Editor View */}
                  {draftContent !== null && (
                    <div className="mt-8 animate-fade-in-up">
                      <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-4">
                          <h3 className="text-xl font-bold text-(--color-brand-primary)">제안서 에디터 (MVP 뷰)</h3>
                          {/* 실시간 협업 접속자 표시 UI */}
                          {connectedUsers.length > 0 && (
                            <div className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                              <Users size={16} className="text-blue-600" />
                              <span className="text-sm font-semibold text-blue-800">접속자 {connectedUsers.length}명:</span>
                              <div className="flex -space-x-2">
                                {connectedUsers.map((state, idx) => (
                                  state.user && (
                                    <div
                                      key={idx}
                                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs border border-white shadow-sm"
                                      style={{ backgroundColor: state.user.color }}
                                      title={state.user.name}
                                    >
                                      {state.user.name.substring(0, 1)}
                                    </div>
                                  )
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {/* 스마트 서류함 토글 버튼 추가 */}
                          <button
                            onClick={() => setShowSmartDrawer(!showSmartDrawer)}
                            className="px-4 py-2 font-semibold rounded-lg transition-colors flex items-center gap-2 bg-(--color-brand-primary) text-white hover:bg-blue-900 shadow-sm"
                          >
                            <Paperclip size={18} />
                            스마트 서류함
                          </button>
                          <button
                            onClick={handleExportPPT}
                            disabled={isExporting}
                            className="px-4 py-2 bg-(--color-brand-secondary) text-(--color-brand-primary) font-semibold rounded-lg hover:brightness-95 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm"
                          >
                            {isExporting ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-inner"></span> : null}
                            {isExporting ? "PPT 생성 중..." : "AI PPT 요약 내보내기 ▶"}
                          </button>
                        </div>
                      </div>
                      <div className="w-full bg-white border border-gray-300 rounded-xl shadow-inner flex overflow-hidden min-h-[500px]">
                        {/* 사이드바 목차 영역 */}
                        <div className="hidden md:block w-64 bg-gray-50 border-r border-gray-200 p-4">
                          <h5 className="font-bold text-gray-700 mb-4 text-sm uppercase tracking-wider">목차 (Outline)</h5>
                          <ul className="text-sm space-y-3 text-gray-600">
                            <li className="font-semibold text-(--color-brand-primary)">1. 제안 개요</li>
                            <li className="pl-3 hover:text-blue-600 cursor-pointer transition-colors">1.1 제안 배경</li>
                            <li className="font-semibold text-(--color-brand-primary)">2. 기술 부문</li>
                            <li className="pl-3 hover:text-blue-600 cursor-pointer transition-colors">2.1 아키텍처 설계</li>
                            <li className="font-semibold text-(--color-brand-primary)">3. 사업 관리</li>
                          </ul>
                        </div>
                        {/* 메인 에디터 영역 */}
                        <div className="flex-1 p-0 relative border-r border-gray-200 flex flex-col bg-white">
                          {/* 가상 서식 툴바 */}
                          <div className="border-b border-gray-200 bg-white p-2 px-4 flex items-center gap-3 text-gray-500 text-sm overflow-x-auto shadow-sm z-10">
                            <select className="bg-transparent border-none outline-none font-semibold text-gray-700 cursor-pointer"><option>제안 개요</option></select>
                            <span className="text-gray-300">∨</span>
                            <select className="bg-transparent border-none outline-none w-12 cursor-pointer"><option>11</option></select>
                            <span className="text-gray-300">∨</span>
                            <div className="w-px h-4 bg-gray-300 mx-1"></div>
                            <button className="font-bold hover:text-blue-600 px-1 text-gray-700">B</button>
                            <button className="italic hover:text-blue-600 px-1 text-gray-700">I</button>
                            <button className="underline hover:text-blue-600 px-1 text-gray-700">U</button>
                            <button className="text-red-500 font-bold underline hover:text-red-700 px-1">A</button>
                            <div className="w-px h-4 bg-gray-300 mx-1"></div>
                            <button className="hover:text-blue-600 px-1">≡</button>
                            <button className="hover:text-blue-600 px-1">∨</button>
                            <button className="hover:text-blue-600 px-1">∞</button>
                            <div className="w-px h-4 bg-gray-300 mx-1"></div>
                            <button className="hover:text-blue-600 px-1 font-bold">≣</button>
                            <button className="hover:text-blue-600 px-1 font-bold">📄</button>
                            <button className="hover:text-blue-600 px-1 font-bold">▶</button>
                            <div className="w-px h-4 bg-gray-300 mx-1"></div>
                            <button className="hover:text-blue-600 px-1">↺</button>
                            <button className="hover:text-blue-600 px-1">↻</button>
                          </div>

                          {connectedUsers.length > 1 && (
                            <div className="absolute top-14 right-4 text-xs text-green-600 font-bold flex items-center gap-1 z-20 bg-white/80 px-2 py-1 rounded">
                              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> 실시간 동기화 중
                            </div>
                          )}
                          <textarea
                            className="w-full flex-1 p-8 resize-none focus:outline-none font-sans text-gray-800 leading-relaxed text-lg"
                            value={draftContent}
                            onChange={handleTextChange}
                            placeholder="내용을 입력하세요..."
                          />
                        </div>

                        {/* 스마트 서류함 (우측 슬라이드 패널) */}
                        {showSmartDrawer && (
                          <div className="w-80 bg-gray-50 p-4 border-l border-gray-200 animate-fade-in-up">
                            <div className="flex justify-between items-center mb-4 border-b border-gray-200 pb-2">
                              <h5 className="font-bold text-(--color-brand-primary) flex items-center gap-2">
                                <Paperclip size={18} /> 증빙서류 맵핑
                              </h5>
                              <button onClick={() => setShowSmartDrawer(false)} className="text-gray-400 hover:text-gray-700">
                                <X size={20} />
                              </button>
                            </div>

                            <div className="text-sm text-gray-600 mb-4">
                              제안서 요구사항에 매핑된 사내 증빙 서류 목록입니다. 클릭 시 내보내기 패키지에 자동 첨부됩니다.
                            </div>

                            <ul className="space-y-3">
                              {MOCK_COMPANY_DOCS.map(doc => (
                                <li key={doc.id} className="bg-white p-3 rounded shadow-sm border border-gray-200 hover:border-(--color-brand-secondary) transition-colors cursor-pointer group">
                                  <div className="flex justify-between items-start">
                                    <span className="font-semibold text-gray-800 text-sm">{doc.name}</span>
                                    <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
                                  </div>
                                  <div className="mt-2 flex justify-between items-center text-xs">
                                    <span className="bg-gray-100 text-gray-500 px-2 py-1 rounded">{doc.type}</span>
                                    <button className="text-blue-600 hover:text-blue-800 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Download size={14} /> 첨부
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>

                            <div className="mt-6 pt-4 border-t border-gray-200">
                              <button className="w-full py-2 bg-gray-800 text-white text-sm font-semibold rounded hover:bg-gray-900 transition-colors">
                                일괄 다운로드 (Zip)
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* 사내 자산/인력 관리 탭 뷰 */}
          {activeTab === 'admin' && (
            <section className="animate-fade-in-up">
              <h2 className="text-2xl font-bold mb-6 text-(--color-brand-primary) flex items-center gap-2">
                <UploadCloud className="text-(--color-brand-secondary)" size={28} /> 사내 지식 및 인적 자원(이력서) AI 업로드 시스템 (설정)
              </h2>

              <div className="bg-white rounded-xl shadow-sm p-8 mb-8 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors bg-gray-50 min-h-[300px]">
                <UploadCloud size={48} className="text-blue-500 mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">프리랜서 이력서 및 직원 프로필 사내 등록</h3>
                <p className="text-gray-500 mb-6 text-center max-w-md">PDF/HWP 형태의 이력서 또는 실적 증명서를 등록하면<br />AI가 핵심 경력과 스킬을 추출해 벡터(Pinecone RAG) 지식으로 덮어씁니다.</p>

                <div className="flex w-full max-w-lg items-center gap-2">
                  <input
                    type="file"
                    onChange={handleAssetFileChange}
                    className="flex-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-800 hover:file:bg-blue-200 cursor-pointer border border-gray-200 rounded p-1 bg-white"
                  />
                  <button
                    onClick={handleAssetUpload}
                    disabled={!assetFile || isAssetUploading}
                    className={`font-semibold py-2 px-6 rounded whitespace-nowrap transition-colors ${!assetFile || isAssetUploading ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                  >
                    {isAssetUploading ? 'AI 파싱 및 적재 중...' : '데이터베이스(DB) 업로드'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4"><FileText size={18} className="text-gray-500" /> 최근 AI 인덱싱(벡터화) 된 자산</h3>
                  <ul className="text-sm text-gray-600 space-y-3">
                    <li className="flex justify-between items-center border-b pb-2">
                      <span>[직원 이력서] 개발센터 홍길동 수석</span>
                      <span className="text-green-600 text-xs font-semibold bg-green-100 px-2 py-1 rounded">적재 완료</span>
                    </li>
                    <li className="flex justify-between items-center border-b pb-2">
                      <span>[과거 제안서] 작년 우정사업본부 클라우드 전환 사업</span>
                      <span className="text-green-600 text-xs font-semibold bg-green-100 px-2 py-1 rounded">적재 완료</span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          )}
        </div>
      </main >
    </div >
  );
}

export default App;
