import React, { useState, useEffect } from 'react';
import { X, Save, Link, Plus, Trash2, Check, Layers, RefreshCw, CloudUpload, Key, BrainCircuit, Eye, EyeOff } from 'lucide-react';
import { ZONE_LABELS, FIELDS_BY_ZONE, FIELD_LABELS, StandardDataMap, ZoneId, ProductPreset, ApiKeyConfig, ModelConfig } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  googleSheetUrl: string;
  setGoogleSheetUrl: (url: string) => void;
  presets: ProductPreset[];
  currentPresetId: string | null;
  setCurrentPresetId: (id: string | null) => void;
  onRefreshPresets: () => Promise<void>;
  isRefreshing: boolean;
  // New props for AI Config
  savedKeys: ApiKeyConfig[];
  setSavedKeys: (keys: ApiKeyConfig[]) => void;
  selectedKeyId: string | null;
  setSelectedKeyId: (id: string | null) => void;
  customModels: ModelConfig[];
  setCustomModels: (models: ModelConfig[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  googleSheetUrl,
  setGoogleSheetUrl,
  presets,
  currentPresetId,
  setCurrentPresetId,
  onRefreshPresets,
  isRefreshing,
  savedKeys,
  setSavedKeys,
  selectedKeyId,
  setSelectedKeyId,
  customModels,
  setCustomModels
}) => {
  const [activeTab, setActiveTab] = useState<'select' | 'manage' | 'ai' | 'url'>('select');
  const [localUrl, setLocalUrl] = useState(googleSheetUrl);
  
  // AI Config Local State
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');
  const [showNewKey, setShowNewKey] = useState(false);
  const [newModelName, setNewModelName] = useState('');
  const [newModelId, setNewModelId] = useState('');

  // Form state for creating new preset
  const [isCreating, setIsCreating] = useState(false);
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [newStructure, setNewStructure] = useState('');
  const [newData, setNewData] = useState<StandardDataMap>({});

  useEffect(() => {
    setLocalUrl(googleSheetUrl);
  }, [googleSheetUrl, isOpen]);

  const handleSaveUrl = () => {
    setGoogleSheetUrl(localUrl);
    alert("Đã lưu URL kết nối!");
  };

  // AI Key Logic
  const handleAddKey = () => {
    if (!newKeyName.trim() || !newKeyValue.trim()) return;
    const newKey: ApiKeyConfig = {
      id: Date.now().toString(),
      name: newKeyName.trim(),
      key: newKeyValue.trim()
    };
    setSavedKeys([...savedKeys, newKey]);
    setNewKeyName('');
    setNewKeyValue('');
  };

  const handleDeleteKey = (id: string) => {
    setSavedKeys(savedKeys.filter(k => k.id !== id));
    if (selectedKeyId === id) setSelectedKeyId(null);
  };

  // AI Model Logic
  const handleAddModel = () => {
    if (!newModelName.trim() || !newModelId.trim()) return;
    const newModel: ModelConfig = {
      id: newModelId.trim(),
      name: newModelName.trim()
    };
    setCustomModels([...customModels, newModel]);
    setNewModelName('');
    setNewModelId('');
  };

  const handleDeleteModel = (id: string) => {
    setCustomModels(customModels.filter(m => m.id !== id));
  };

  // Handle Preset Creation
  const handleCreatePreset = async () => {
    if (!newProductName.trim() || !newStructure.trim()) {
      alert("Vui lòng nhập Tên sản phẩm và Cấu trúc");
      return;
    }
    if (!googleSheetUrl) {
      alert("Chưa cấu hình URL Google Sheet!");
      return;
    }

    setIsSavingCloud(true);
    try {
      const payload = {
        action: "save_standard",
        productName: newProductName.trim(),
        structure: newStructure.trim(),
        data: newData
      };

      await fetch(googleSheetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      await new Promise(r => setTimeout(r, 2000));
      await onRefreshPresets();
      
      setIsCreating(false);
      setNewProductName('');
      setNewStructure('');
      setNewData({});
      alert("Đã gửi chuẩn mới lên Sheet!");
    } catch (error) {
      alert("Lỗi kết nối khi lưu chuẩn.");
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleNewDataChange = (key: string, value: string) => {
    const numValue = value === '' ? undefined : parseFloat(value);
    setNewData(prev => ({ ...prev, [key]: numValue }));
  };

  const currentPreset = presets.find(p => p.id === currentPresetId);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <SettingsIcon tab={activeTab} />
            {activeTab === 'select' && "Chọn Sản Phẩm"}
            {activeTab === 'manage' && "Quản lý Data Chuẩn"}
            {activeTab === 'ai' && "Cấu hình AI (Gemini)"}
            {activeTab === 'url' && "Kết nối Cloud"}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 overflow-x-auto no-scrollbar">
           <TabButton id="select" label="Sản Phẩm" active={activeTab} onClick={setActiveTab} />
           <TabButton id="manage" label="Data Chuẩn" active={activeTab} onClick={setActiveTab} />
           <TabButton id="ai" label="Cấu hình AI" active={activeTab} onClick={setActiveTab} />
           <TabButton id="url" label="Kết nối" active={activeTab} onClick={setActiveTab} />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-950/30">
          
          {/* TAB 1: SELECT */}
          {activeTab === 'select' && (
            <div className="space-y-6">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                   <label className="block text-sm font-medium text-slate-300">Đơn hàng hiện tại</label>
                   <button onClick={onRefreshPresets} disabled={isRefreshing} className="text-xs flex items-center gap-1 text-blue-400">
                     <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
                     Đồng bộ dữ liệu
                   </button>
                </div>
                {presets.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 border-2 border-dashed border-slate-800 rounded-lg">
                    <p className="text-sm">Chưa có dữ liệu. Hãy Sync hoặc kiểm tra kết nối.</p>
                  </div>
                ) : (
                  <select 
                    value={currentPresetId || ''} 
                    onChange={(e) => setCurrentPresetId(e.target.value || null)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">-- Chọn Sản Phẩm --</option>
                    {presets.map(p => (
                      <option key={p.id} value={p.id}>{p.productName} - {p.structure}</option>
                    ))}
                  </select>
                )}
              </div>
              {currentPreset && (
                <div className="space-y-4 animate-fade-in">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Thông số chuẩn:</h3>
                  <div className="grid grid-cols-2 gap-3 opacity-85">
                     {Object.entries(currentPreset.data).map(([key, val]) => (
                        val !== undefined && (
                          <div key={key} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center shadow-inner">
                             <span className="text-[11px] text-slate-500 truncate mr-2">{FIELD_LABELS[key]}</span>
                             <span className="text-sm font-mono font-bold text-blue-400">{val}</span>
                          </div>
                        )
                     ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MANAGE PRESETS */}
          {activeTab === 'manage' && (
            <div className="space-y-6">
              {!isCreating ? (
                <div className="space-y-4">
                  <button onClick={() => setIsCreating(true)} className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
                    <Plus size={20} /> Tạo Bộ Chuẩn Mới
                  </button>
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-400">Danh sách chuẩn hiện có ({presets.length})</h3>
                    <div className="max-h-60 overflow-y-auto custom-scrollbar bg-slate-900 rounded-xl border border-slate-800">
                        {presets.map(p => (
                        <div key={p.id} className="p-3 border-b border-slate-800 last:border-0 flex justify-between items-center">
                            <div>
                                <div className="font-bold text-white text-sm">{p.productName}</div>
                                <div className="text-xs text-slate-500">{p.structure}</div>
                            </div>
                        </div>
                        ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">Thêm chuẩn lên Cloud</h3>
                    <button onClick={() => setIsCreating(false)} className="text-sm text-slate-400 hover:text-white">Hủy</button>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" value={newProductName} onChange={e => setNewProductName(e.target.value)} placeholder="Tên Sản Phẩm *" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white text-sm" />
                    <input type="text" value={newStructure} onChange={e => setNewStructure(e.target.value)} placeholder="Cấu Trúc *" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white text-sm" />
                  </div>
                  <div className="space-y-4 border-t border-slate-800 pt-4">
                    {(Object.keys(ZONE_LABELS) as ZoneId[]).map(zoneId => (
                      <div key={zoneId} className="bg-slate-900/50 rounded-xl p-3 border border-slate-800">
                        <h4 className="text-[10px] font-bold text-blue-400 mb-2 uppercase">{ZONE_LABELS[zoneId]}</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {FIELDS_BY_ZONE[zoneId].map(fieldKey => (
                            <div key={fieldKey}>
                              <label className="text-[9px] text-slate-500 block truncate">{FIELD_LABELS[fieldKey]}</label>
                              <input type="number" step="0.1" value={newData[fieldKey] ?? ''} onChange={(e) => handleNewDataChange(fieldKey, e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white text-xs" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={handleCreatePreset} disabled={isSavingCloud} className="w-full py-3 bg-green-600 text-white rounded-xl font-bold disabled:opacity-50">
                    {isSavingCloud ? "Đang gửi..." : "Lưu lên Google Sheet"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: AI CONFIG (NEW) */}
          {activeTab === 'ai' && (
            <div className="space-y-8">
              
              {/* API Key Management */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Key size={18} className="text-blue-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Quản lý API Key</h3>
                </div>

                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 mb-4">
                  <div className="flex flex-col gap-3">
                    <input 
                      type="text" 
                      placeholder="Tên gợi nhớ (VD: Key dự phòng)" 
                      value={newKeyName} 
                      onChange={e => setNewKeyName(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
                    />
                    <div className="relative">
                      <input 
                        type={showNewKey ? "text" : "password"} 
                        placeholder="Dán Gemini API Key" 
                        value={newKeyValue} 
                        onChange={e => setNewKeyValue(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
                      />
                      <button 
                        onClick={() => setShowNewKey(!showNewKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                      >
                        {showNewKey ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <button 
                      onClick={handleAddKey}
                      className="bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1 transition-colors"
                    >
                      <Plus size={14} /> Thêm Key mới
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                   <div 
                     onClick={() => setSelectedKeyId(null)}
                     className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${selectedKeyId === null ? 'bg-blue-600/20 border-blue-500' : 'bg-slate-900 border-slate-800 hover:border-slate-700'}`}
                   >
                      <div>
                        <div className="text-sm font-bold text-white">Mặc định (AI Studio)</div>
                        <div className="text-[10px] text-slate-400">Sử dụng API Key hệ thống cung cấp</div>
                      </div>
                      {selectedKeyId === null && <Check size={16} className="text-blue-400" />}
                   </div>

                   {savedKeys.map(k => (
                     <div 
                       key={k.id}
                       className={`p-3 rounded-lg border flex items-center justify-between transition-all ${selectedKeyId === k.id ? 'bg-blue-600/20 border-blue-500' : 'bg-slate-900 border-slate-800'}`}
                     >
                        <div onClick={() => setSelectedKeyId(k.id)} className="flex-1 cursor-pointer">
                          <div className="text-sm font-bold text-white">{k.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">••••••••{k.key.slice(-4)}</div>
                        </div>
                        <button 
                          onClick={() => handleDeleteKey(k.id)}
                          className="p-1.5 text-slate-500 hover:text-red-400"
                        >
                          <Trash2 size={16} />
                        </button>
                     </div>
                   ))}
                </div>
              </section>

              {/* Model Management */}
              <section>
                <div className="flex items-center gap-2 mb-4 pt-4 border-t border-slate-800">
                  <BrainCircuit size={18} className="text-blue-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Phiên bản Gemini</h3>
                </div>

                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 mb-4">
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" 
                      placeholder="Tên (VD: Flash 2.0)" 
                      value={newModelName} 
                      onChange={e => setNewModelName(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none"
                    />
                    <input 
                      type="text" 
                      placeholder="ID (VD: gemini-2.0-flash)" 
                      value={newModelId} 
                      onChange={e => setNewModelId(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none"
                    />
                  </div>
                  <button 
                    onClick={handleAddModel}
                    className="w-full mt-3 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1"
                  >
                    <Plus size={14} /> Thêm Model mới
                  </button>
                </div>

                <div className="space-y-2">
                   {customModels.map(m => (
                     <div key={m.id} className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex justify-between items-center">
                        <div>
                          <div className="text-sm font-bold text-white">{m.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{m.id}</div>
                        </div>
                        <button onClick={() => handleDeleteModel(m.id)} className="p-1.5 text-slate-500 hover:text-red-400">
                           <Trash2 size={16} />
                        </button>
                     </div>
                   ))}
                   {customModels.length === 0 && (
                     <p className="text-center text-xs text-slate-500 py-4 italic">Chưa có model tùy chỉnh nào được thêm.</p>
                   )}
                </div>
              </section>
            </div>
          )}

          {/* TAB 4: URL */}
          {activeTab === 'url' && (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-300">Google Apps Script URL</label>
              <div className="relative">
                <Link className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input type="text" value={localUrl} onChange={(e) => setLocalUrl(e.target.value)} placeholder="https://script.google.com/..." className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <button onClick={handleSaveUrl} className="w-full py-2 bg-blue-600 text-white rounded-lg font-bold">Lưu URL</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TabButton = ({ id, label, active, onClick }: any) => (
  <button onClick={() => onClick(id)} className={`flex-1 py-3 px-4 text-xs font-bold whitespace-nowrap transition-colors uppercase tracking-tight ${active === id ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-800/30' : 'text-slate-500 hover:text-slate-300'}`}>
    {label}
  </button>
);

const SettingsIcon = ({ tab }: { tab: string }) => {
  if (tab === 'select') return <Check size={20} className="text-blue-400" />;
  if (tab === 'manage') return <Layers size={20} className="text-blue-400" />;
  if (tab === 'ai') return <BrainCircuit size={20} className="text-blue-400" />;
  return <Link size={20} className="text-blue-400" />;
};
