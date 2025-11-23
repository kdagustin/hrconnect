import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Category, FileDocument, Folder } from './types';
import { FILES, FOLDERS as DEFAULT_FOLDERS } from './constants';
import { Icons } from './components/Icons';

// --- Helpers for Avatar ---
const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const AVATAR_COLORS = [
  'bg-red-500', 'bg-orange-600', 'bg-amber-500', 'bg-green-600', 
  'bg-emerald-600', 'bg-teal-600', 'bg-cyan-600', 'bg-blue-600', 
  'bg-indigo-600', 'bg-violet-600', 'bg-purple-600', 'bg-fuchsia-600', 
  'bg-pink-600', 'bg-rose-600'
];

const getUserColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
};

// --- Types for Auth ---
interface User {
  name: string;
  email: string; // Used as username/identifier
  role: 'admin' | 'student';
  campus?: string;
  studentId?: string;
  program?: string;
  yearLevel?: string;
  avatar?: string; // Base64 string for profile picture
}

// Extended type for storage to include password
interface StoredUser extends User {
  password: string;
}

// --- Modals ---

interface CreateFolderModalProps {
  category: Category;
  onClose: () => void;
  onCreate: (folderData: { name: string; description: string }) => void;
}

const CreateFolderModal: React.FC<CreateFolderModalProps> = ({ category, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    onCreate({ name, description });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-indigo-600 p-4 flex items-center justify-between text-white">
          <h3 className="font-semibold text-lg">Create New Folder</h3>
          <button onClick={onClose} className="hover:bg-indigo-700 p-1 rounded-full transition">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-indigo-50 p-3 rounded-lg text-sm text-indigo-800 mb-4">
            Creating folder in: <strong>{category}</strong>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Folder Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. 1st Year, BSBA Marketing"
              className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
            <input 
              type="text" 
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="e.g. General class schedules"
              className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
            />
          </div>
          <div className="pt-4 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition shadow-sm">Create Folder</button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface UploadModalProps {
  currentFolderId: string | null;
  folders: Folder[];
  onClose: () => void;
  onUpload: (fileData: Omit<FileDocument, 'id' | 'dateModified' | 'size'>) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ currentFolderId, folders, onClose, onUpload }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'pdf' | 'docx' | 'xlsx' | 'img'>('pdf');
  const [folderId, setFolderId] = useState(currentFolderId || (folders[0]?.id || ''));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !folderId) return;
    onUpload({ name, type, folderId });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-brand-600 p-4 flex items-center justify-between text-white">
          <h3 className="font-semibold text-lg">Upload New File</h3>
          <button onClick={onClose} className="hover:bg-brand-700 p-1 rounded-full transition">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">File Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Course Syllabus 2024"
              className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">File Type</label>
              <select 
                value={type} 
                onChange={e => setType(e.target.value as any)}
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
              >
                <option value="pdf">PDF</option>
                <option value="docx">DOCX</option>
                <option value="xlsx">XLSX</option>
                <option value="img">Image</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Folder</label>
              <select 
                value={folderId} 
                onChange={e => setFolderId(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
              >
                {folders.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition shadow-sm">Upload File</button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ProfileModalProps {
  user: StoredUser;
  onClose: () => void;
  onSave: (updatedData: Partial<StoredUser>) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ user, onClose, onSave }) => {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState(user.password);
  
  // New Fields
  const [campus, setCampus] = useState(user.campus || '');
  const [studentId, setStudentId] = useState(user.studentId || '');
  const [program, setProgram] = useState(user.program || '');
  const [yearLevel, setYearLevel] = useState(user.yearLevel || '');
  
  const [avatar, setAvatar] = useState(user.avatar || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      email,
      password,
      campus,
      studentId,
      program,
      yearLevel,
      avatar
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
        <div className="bg-white border-b border-slate-100 p-4 flex items-center justify-between shrink-0">
          <h3 className="font-bold text-lg text-slate-800">Profile Settings</h3>
          <button onClick={onClose} className="hover:bg-slate-100 p-2 rounded-full transition text-slate-500">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="overflow-y-auto p-6">
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col items-center mb-6">
              <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className={`w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg ${!avatar ? getUserColor(name) + ' flex items-center justify-center' : ''}`}>
                  {avatar ? (
                    <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-white tracking-wider">{getInitials(name)}</span>
                  )}
                </div>
                <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Icons.Camera className="w-8 h-8 text-white" />
                </div>
                <div className="absolute bottom-0 right-0 bg-brand-500 p-1.5 rounded-full border-2 border-white shadow-sm">
                  <Icons.Edit2 className="w-3 h-3 text-white" />
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileChange}
              />
              <p className="mt-2 text-xs text-slate-500">Click to upload new photo</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
                <div className="relative">
                  <Icons.User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label>
                <div className="relative">
                  <Icons.FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Student ID</label>
                  <div className="relative">
                    <Icons.IdCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      value={studentId}
                      onChange={e => setStudentId(e.target.value)}
                      placeholder="e.g. 2023-0001"
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Year Level</label>
                  <div className="relative">
                    <Icons.Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      value={yearLevel}
                      onChange={e => setYearLevel(e.target.value)}
                      placeholder="e.g. 4th Year"
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Campus / College</label>
                <div className="relative">
                  <Icons.Home className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    value={campus}
                    onChange={e => setCampus(e.target.value)}
                    placeholder="e.g. Sumacab Campus"
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Program / Course</label>
                <div className="relative">
                  <Icons.GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    value={program}
                    onChange={e => setProgram(e.target.value)}
                    placeholder="e.g. BS Information Technology"
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 mt-2">
                 <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Change Password</label>
                <div className="relative">
                  <Icons.Settings className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button type="button" onClick={onClose} className="flex-1 py-2.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl font-medium transition text-sm">
                Cancel
              </button>
              <button type="submit" className="flex-1 py-2.5 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 transition shadow-lg shadow-brand-200 text-sm">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// --- Dashboard Component ---

interface DashboardProps {
  user: User;
  fullUserData: StoredUser;
  onLogout: () => void;
  files: FileDocument[];
  folders: Folder[];
  onAddFile: (file: Omit<FileDocument, 'id' | 'dateModified' | 'size'>) => void;
  onAddFolder: (folderData: { name: string; description: string; category: Category }) => void;
  onDeleteFile: (id: string) => void;
  onRenameFile: (id: string, newName: string) => void;
  onUpdateUser: (data: Partial<StoredUser>) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  user, 
  fullUserData,
  onLogout, 
  files,
  folders,
  onAddFile,
  onAddFolder,
  onDeleteFile, 
  onRenameFile,
  onUpdateUser
}) => {
  const [activeTab, setActiveTab] = useState<Category>(Category.SYLLABUS);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // UI State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const isAdmin = user.role === 'admin';
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Close profile menu on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- Derived State ---
  const isSearching = searchQuery.length > 0;

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    return files.filter(file => 
      file.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, isSearching, files]);

  const currentFolders = useMemo(() => {
    return folders.filter(f => f.category === activeTab);
  }, [activeTab, folders]);

  const currentFiles = useMemo(() => {
    if (!currentFolderId) return [];
    return files.filter(f => f.folderId === currentFolderId);
  }, [currentFolderId, files]);

  const currentFolderData = folders.find(f => f.id === currentFolderId);

  // --- Handlers ---
  const handleTabChange = (category: Category) => {
    setActiveTab(category);
    setCurrentFolderId(null);
    setSearchQuery('');
  };

  const handleFolderClick = (folderId: string) => {
    setCurrentFolderId(folderId);
  };

  const handleBackToFolders = () => {
    setCurrentFolderId(null);
  };

  const handleDownload = (e: React.MouseEvent, file: FileDocument) => {
    e.stopPropagation();
    alert(`Starting download for: ${file.name}`);
  };

  const startEditing = (file: FileDocument) => {
    setEditingFileId(file.id);
    setEditName(file.name);
  };

  const saveEditing = () => {
    if (editingFileId && editName.trim()) {
      onRenameFile(editingFileId, editName);
    }
    setEditingFileId(null);
    setEditName('');
  };

  const cancelEditing = () => {
    setEditingFileId(null);
    setEditName('');
  };

  const getTabIcon = (cat: Category) => {
    switch (cat) {
      case Category.SYLLABUS: return <Icons.BookOpen className="w-5 h-5" />;
      case Category.FACULTY_LOADING: return <Icons.Briefcase className="w-5 h-5" />;
      case Category.CLASS_SCHEDULES: return <Icons.Calendar className="w-5 h-5" />;
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <Icons.FileText className="w-10 h-10 text-red-500" />;
      case 'xlsx': return <Icons.FileSpreadsheet className="w-10 h-10 text-green-600" />;
      case 'img': return <Icons.FileImage className="w-10 h-10 text-purple-500" />;
      default: return <Icons.FileText className="w-10 h-10 text-blue-500" />;
    }
  };

  // --- Render Helpers ---
  const renderAvatar = (size = "w-9 h-9") => {
    if (user.avatar) {
      return (
        <img 
          src={user.avatar} 
          alt={user.name} 
          className={`${size} rounded-full object-cover border-2 border-white shadow-sm box-border`}
        />
      );
    }
    return (
      <div className={`${size} rounded-full text-white flex items-center justify-center text-sm font-bold border-2 border-white shadow-sm box-border tracking-wider ${getUserColor(user.name)}`}>
        {getInitials(user.name)}
      </div>
    );
  };

  const renderProfileDropdown = () => (
    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="px-4 py-3 border-b border-slate-100">
        <p className="text-sm font-semibold text-slate-800 truncate">{user.name}</p>
        <p className="text-xs text-slate-500 truncate">{user.email}</p>
        {user.campus && (
          <p className="text-xs text-brand-600 mt-1 font-medium">{user.campus}</p>
        )}
      </div>
      <button 
        onClick={() => { setIsProfileMenuOpen(false); setIsProfileModalOpen(true); }}
        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600 flex items-center gap-2 transition"
      >
        <Icons.Settings className="w-4 h-4" /> Profile Settings
      </button>
      <button 
        onClick={onLogout}
        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition"
      >
        <Icons.LogOut className="w-4 h-4" /> Logout
      </button>
    </div>
  );

  const renderHeader = () => (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:h-16 flex items-center justify-between gap-4">
        
        {/* Logo Section */}
        <div className="flex items-center gap-2 cursor-pointer shrink-0" onClick={() => {
              setSearchQuery('');
              setCurrentFolderId(null);
          }}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${isAdmin ? 'bg-indigo-600' : 'bg-brand-600'}`}>
              <Icons.Folder className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none">ScholaFile</h1>
              {isAdmin && <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mt-0.5">Admin Console</span>}
            </div>
        </div>

        {/* Search Bar - Hidden on very small screens if needed, or flexed */}
        <div className="hidden md:block flex-1 max-w-lg mx-8 relative">
          <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder={isAdmin ? "Search all files..." : "Search files..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white border focus:border-brand-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 rounded-full transition-all outline-none text-sm"
          />
          {isSearching && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Actions Section */}
        <div className="flex items-center gap-3">
          {isAdmin && (
            <button 
              onClick={() => setIsUploadModalOpen(true)}
              className="hidden md:flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition mr-2 shadow-sm"
            >
              <Icons.Upload className="w-4 h-4" /> Upload
            </button>
          )}

          {/* User Profile Dropdown */}
          <div className="relative" ref={profileMenuRef}>
            <button 
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center gap-2 focus:outline-none"
            >
              <div className="text-right hidden lg:block">
                <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500 uppercase tracking-wider text-right">{user.role}</p>
              </div>
              {renderAvatar()}
            </button>

            {isProfileMenuOpen && renderProfileDropdown()}
          </div>
        </div>
      </div>
      
      {/* Mobile Search Bar (visible below header on small screens) */}
      <div className="md:hidden px-4 pb-3">
         <div className="relative">
          <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-brand-500"
          />
         </div>
      </div>
    </header>
  );

  const renderTabs = () => (
    <nav className="bg-white border-b border-slate-200 shadow-sm mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-4 md:space-x-8 overflow-x-auto no-scrollbar pb-1">
          {Object.values(Category).map((cat) => (
            <button
              key={cat}
              onClick={() => handleTabChange(cat)}
              className={`
                flex items-center gap-2 py-4 px-1 border-b-2 text-sm font-medium whitespace-nowrap transition-colors
                ${activeTab === cat && !isSearching
                  ? (isAdmin ? 'border-indigo-600 text-indigo-700' : 'border-brand-600 text-brand-700')
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}
              `}
            >
              {getTabIcon(cat)}
              {cat}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );

  const renderBreadcrumbs = () => {
    if (isSearching) return <div className="text-sm text-slate-500 mb-6">Search Results for "{searchQuery}"</div>;

    return (
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 mb-6">
        <span 
          onClick={() => { setCurrentFolderId(null); }}
          className="hover:text-brand-600 cursor-pointer flex items-center gap-1"
        >
          <Icons.Home className="w-4 h-4" /> Home
        </span>
        <Icons.ChevronRight className="w-4 h-4 text-slate-300" />
        <span 
           onClick={() => setCurrentFolderId(null)}
           className={`hover:text-brand-600 cursor-pointer ${!currentFolderId ? (isAdmin ? 'font-semibold text-indigo-700' : 'font-semibold text-brand-700') : ''}`}
        >
          {activeTab}
        </span>
        {currentFolderData && (
          <>
            <Icons.ChevronRight className="w-4 h-4 text-slate-300" />
            <span className={`font-semibold truncate max-w-[150px] md:max-w-none ${isAdmin ? 'text-indigo-700' : 'text-brand-700'}`}>
              {currentFolderData.name}
            </span>
          </>
        )}
      </div>
    );
  };

  const renderFolderGrid = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      {currentFolders.map(folder => (
        <div 
          key={folder.id}
          onClick={() => handleFolderClick(folder.id)}
          className={`group bg-white p-5 md:p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-start gap-4 active:scale-[0.99] ${isAdmin ? 'hover:border-indigo-300' : 'hover:border-brand-300'}`}
        >
          <div className={`p-3 rounded-lg transition-colors shrink-0 ${isAdmin ? 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white' : 'bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white'}`}>
            <Icons.Folder className="w-8 h-8" />
          </div>
          <div>
            <h3 className={`font-semibold text-slate-800 transition-colors ${isAdmin ? 'group-hover:text-indigo-700' : 'group-hover:text-brand-700'}`}>{folder.name}</h3>
            <p className="text-sm text-slate-500 mt-1">{folder.description}</p>
            <div className={`mt-3 text-xs font-medium flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity md:transform md:translate-x-[-10px] md:group-hover:translate-x-0 ${isAdmin ? 'text-indigo-600' : 'text-brand-600'}`}>
              Open Folder <Icons.ChevronRight className="w-3 h-3" />
            </div>
          </div>
        </div>
      ))}
      
      {/* Empty State for Folders if none exist */}
      {currentFolders.length === 0 && (
        <div className="col-span-full text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-400">
           <p>No folders in this category.</p>
        </div>
      )}
    </div>
  );

  const renderFileList = (fileList: FileDocument[]) => {
    if (fileList.length === 0) {
      return (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icons.FileText className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">No files found</h3>
          <p className="text-slate-500 mb-6">This folder is currently empty.</p>
          {isAdmin && (
             <button 
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
             >
               <Icons.Upload className="w-4 h-4" /> Upload First File
             </button>
          )}
        </div>
      );
    }

    return (
      <>
        {/* Desktop Table View */}
        <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">Size</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-40 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fileList.map(file => (
                <tr key={file.id} className="hover:bg-slate-50 transition-colors group cursor-default">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      {getFileIcon(file.type)}
                      <div className="flex-1">
                        {editingFileId === file.id ? (
                           <div className="flex items-center gap-2">
                             <input 
                                type="text" 
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="border border-indigo-300 rounded px-2 py-1 text-sm w-full outline-none focus:ring-2 focus:ring-indigo-500"
                                autoFocus
                             />
                             <button onClick={saveEditing} className="text-green-600 hover:bg-green-100 p-1 rounded"><Icons.Save className="w-4 h-4" /></button>
                             <button onClick={cancelEditing} className="text-red-500 hover:bg-red-100 p-1 rounded"><Icons.X className="w-4 h-4" /></button>
                           </div>
                        ) : (
                          <>
                            <p className="text-sm font-medium text-slate-900">{file.name}</p>
                            {isSearching && (
                              <p className="text-xs text-slate-400 mt-0.5">
                                in {folders.find(f => f.id === file.folderId)?.name}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">{file.dateModified}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">{file.size}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button 
                        onClick={(e) => handleDownload(e, file)}
                        title="Download"
                        className="text-slate-600 hover:text-brand-600 bg-slate-100 hover:bg-brand-50 p-2 rounded-lg transition"
                       >
                         <Icons.Download className="w-4 h-4" />
                       </button>

                       {isAdmin && (
                         <>
                           <button 
                            onClick={() => startEditing(file)}
                            title="Rename"
                            className="text-slate-600 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 p-2 rounded-lg transition"
                           >
                             <Icons.Edit2 className="w-4 h-4" />
                           </button>
                           <button 
                            onClick={() => onDeleteFile(file.id)}
                            title="Delete"
                            className="text-slate-600 hover:text-red-600 bg-slate-100 hover:bg-red-50 p-2 rounded-lg transition"
                           >
                             <Icons.Trash2 className="w-4 h-4" />
                           </button>
                         </>
                       )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card/List View */}
        <div className="md:hidden grid grid-cols-1 gap-3">
          {fileList.map(file => (
            <div key={file.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm active:scale-[0.98] transition-transform">
              <div className="flex items-start gap-3 mb-3">
                <div className="shrink-0">
                  {getFileIcon(file.type)}
                </div>
                <div className="flex-1 min-w-0">
                  {editingFileId === file.id ? (
                      <div className="mb-2">
                        <input 
                           type="text" 
                           value={editName}
                           onChange={(e) => setEditName(e.target.value)}
                           className="border border-indigo-300 rounded px-2 py-1 text-sm w-full mb-2"
                        />
                        <div className="flex gap-2">
                           <button onClick={saveEditing} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Save</button>
                           <button onClick={cancelEditing} className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">Cancel</button>
                        </div>
                      </div>
                   ) : (
                     <>
                        <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                          <span>{file.dateModified}</span>
                          <span>•</span>
                          <span>{file.size}</span>
                        </div>
                        {isSearching && (
                          <p className="text-xs text-slate-400 mt-0.5 truncate">
                            in {folders.find(f => f.id === file.folderId)?.name}
                          </p>
                        )}
                     </>
                   )}
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={(e) => handleDownload(e, file)}
                  className={`flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-slate-200 transition ${isAdmin ? 'w-auto' : 'w-full'}`}
                >
                  <Icons.Download className="w-4 h-4" /> {isAdmin ? 'Download' : 'Download File'}
                </button>
                {isAdmin && (
                  <>
                     <button 
                        onClick={() => startEditing(file)}
                        className="p-2.5 bg-slate-100 text-indigo-600 rounded-lg hover:bg-indigo-50 border border-transparent hover:border-indigo-100"
                      >
                        <Icons.Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onDeleteFile(file.id)}
                        className="p-2.5 bg-slate-100 text-red-600 rounded-lg hover:bg-red-50 border border-transparent hover:border-red-100"
                      >
                        <Icons.Trash2 className="w-4 h-4" />
                      </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderFooter = () => (
    <footer className="bg-white border-t border-slate-200 mt-auto py-8">
      <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
        <p className="font-semibold text-slate-900 text-sm">© 2025 NEUST Students</p>
        <p className="text-slate-700 text-sm font-medium">Dr. Racquel S. Mallare - Administrative Office Management</p>
        <p className="text-slate-700 text-sm">Project Leader <span className="font-semibold text-slate-900">Lyra Panga</span> Presented by Group 2</p>
      </div>
    </footer>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
      {renderHeader()}
      
      {!isSearching && renderTabs()}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 mb-12">
        {renderBreadcrumbs()}

        {isSearching ? (
          renderFileList(searchResults)
        ) : (
          <>
            {!currentFolderId ? (
              <>
                <div className="mb-6 flex items-end justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">{activeTab}</h2>
                    <p className="text-slate-500 mt-1">Select a category folder to view files.</p>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setIsCreateFolderModalOpen(true)} 
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-sm text-sm font-medium flex items-center gap-2 transition"
                      >
                        <Icons.Plus className="w-4 h-4" /> New Folder
                      </button>
                    </div>
                  )}
                </div>
                {renderFolderGrid()}
              </>
            ) : (
              <>
                 <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                      <button onClick={handleBackToFolders} className="hover:bg-slate-200 p-1 rounded-full transition -ml-1">
                        <Icons.ArrowLeft className="w-6 h-6" />
                      </button>
                      {currentFolderData?.name}
                    </h2>
                    <p className="text-slate-500 mt-1 ml-9">{currentFolderData?.description}</p>
                  </div>
                  {isAdmin && (
                     <button 
                      onClick={() => setIsUploadModalOpen(true)}
                      className="flex items-center gap-2 bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium"
                     >
                       <Icons.Plus className="w-4 h-4" /> Add File
                     </button>
                  )}
                </div>
                {renderFileList(currentFiles)}
              </>
            )}
          </>
        )}
      </main>

      {renderFooter()}

      {/* Modals */}
      {isCreateFolderModalOpen && (
        <CreateFolderModal 
          category={activeTab}
          onClose={() => setIsCreateFolderModalOpen(false)}
          onCreate={(data) => {
            onAddFolder({ ...data, category: activeTab });
          }}
        />
      )}

      {isUploadModalOpen && (
        <UploadModal 
          currentFolderId={currentFolderId} 
          folders={folders} 
          onClose={() => setIsUploadModalOpen(false)}
          onUpload={(data) => {
            onAddFile(data);
            setIsUploadModalOpen(false);
          }}
        />
      )}

      {isProfileModalOpen && (
        <ProfileModal 
          user={fullUserData}
          onClose={() => setIsProfileModalOpen(false)}
          onSave={(data) => {
            onUpdateUser(data);
          }}
        />
      )}
    </div>
  );
};


// --- Auth Logic & Main App Component ---

const DEFAULT_ADMIN_USER: StoredUser = {
  name: 'Administrator',
  email: 'admintech',
  role: 'admin',
  password: 'admin'
};

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoginMode, setIsLoginMode] = useState(true); // Default to Login based on image context
  
  // App Data State (Lifted up to persist across user sessions)
  
  // 1. Folders State (Lifted from constants)
  const [folders, setFolders] = useState<Folder[]>(() => {
    try {
      const saved = localStorage.getItem('scholafile_folders_v1');
      return saved ? JSON.parse(saved) : DEFAULT_FOLDERS;
    } catch (e) {
      return DEFAULT_FOLDERS;
    }
  });

  // 2. Files State
  const [files, setFiles] = useState<FileDocument[]>(() => {
    try {
      // Using v3 key to force reload of new default data structure
      const saved = localStorage.getItem('scholafile_files_v3');
      return saved ? JSON.parse(saved) : FILES;
    } catch (e) {
      console.error('Failed to parse files from local storage', e);
      return FILES;
    }
  });

  // Registered Users State (Simulating Database)
  const [registeredUsers, setRegisteredUsers] = useState<StoredUser[]>(() => {
     try {
       const saved = localStorage.getItem('scholafile_users');
       return saved ? JSON.parse(saved) : [DEFAULT_ADMIN_USER];
     } catch (e) {
       return [DEFAULT_ADMIN_USER];
     }
  });

  // --- Persistence Effects ---
  useEffect(() => {
    localStorage.setItem('scholafile_folders_v1', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('scholafile_files_v3', JSON.stringify(files));
  }, [files]);

  useEffect(() => {
    localStorage.setItem('scholafile_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  // Auth Form State
  const [authName, setAuthName] = useState('');
  const [authIdentifier, setAuthIdentifier] = useState(''); // Email or Username
  const [authPassword, setAuthPassword] = useState('');
  const [authCampus, setAuthCampus] = useState('');
  const [authError, setAuthError] = useState('');

  // --- Folder Actions ---
  const handleAddFolder = (folderData: { name: string; description: string; category: Category }) => {
    const newFolder: Folder = {
      id: `folder-${Date.now()}`,
      name: folderData.name,
      description: folderData.description,
      category: folderData.category
    };
    setFolders(prev => [...prev, newFolder]);
  };

  // --- File Actions ---
  const handleAddFile = (newFile: Omit<FileDocument, 'id' | 'dateModified' | 'size'>) => {
    const fileToAdd: FileDocument = {
      ...newFile,
      id: `new-${Date.now()}`,
      dateModified: new Date().toISOString().split('T')[0], // Current YYYY-MM-DD
      size: `${(Math.random() * 5 + 0.5).toFixed(1)} MB` // Random size for demo
    };
    setFiles(prev => [...prev, fileToAdd]);
  };

  const handleDeleteFile = (id: string) => {
    if (confirm('Are you sure you want to delete this file? This action cannot be undone.')) {
      setFiles(prev => prev.filter(f => f.id !== id));
    }
  };

  const handleRenameFile = (id: string, newName: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, name: newName } : f));
  };

  // --- User Actions ---
  const handleUpdateUser = (updatedData: Partial<StoredUser>) => {
    if (!currentUser) return;
    
    // Update local state for immediate UI feedback
    setCurrentUser(prev => prev ? ({...prev, ...updatedData}) : null);

    // Update persistent storage
    setRegisteredUsers(prev => prev.map(u => {
      if (u.email === currentUser.email) {
        return { ...u, ...updatedData };
      }
      return u;
    }));
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const foundUser = registeredUsers.find(
      u => (u.email === authIdentifier || u.name === authIdentifier) && u.password === authPassword
    );

    if (foundUser) {
      setCurrentUser({
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.role,
        // Fix: Cast foundUser to any to access legacy areaOfInterest property for backward compatibility
        campus: foundUser.campus || (foundUser as any).areaOfInterest, 
        studentId: foundUser.studentId,
        program: foundUser.program,
        yearLevel: foundUser.yearLevel,
        avatar: foundUser.avatar
      });
    } else {
      setAuthError('Invalid credentials. Please try again.');
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!authName || !authIdentifier || !authPassword) {
      setAuthError('Please fill in all required fields.');
      return;
    }

    // Check if user already exists
    if (registeredUsers.some(u => u.email === authIdentifier)) {
      setAuthError('A user with this email/username already exists.');
      return;
    }

    const newUser: StoredUser = {
      name: authName,
      email: authIdentifier,
      role: 'student',
      campus: authCampus,
      password: authPassword
    };

    setRegisteredUsers(prev => [...prev, newUser]);
    
    // Auto login after signup
    setCurrentUser(newUser);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthName('');
    setAuthIdentifier('');
    setAuthPassword('');
    setAuthCampus('');
    setAuthError('');
    setIsLoginMode(true); 
  };

  if (currentUser) {
    // We need to pass the full user data (including password) to the Dashboard for editing purposes
    const fullUserData = registeredUsers.find(u => u.email === currentUser.email) || DEFAULT_ADMIN_USER;

    return (
      <Dashboard 
        user={currentUser} 
        fullUserData={fullUserData}
        onLogout={handleLogout} 
        files={files}
        folders={folders}
        onAddFile={handleAddFile}
        onAddFolder={handleAddFolder}
        onDeleteFile={handleDeleteFile}
        onRenameFile={handleRenameFile}
        onUpdateUser={handleUpdateUser}
      />
    );
  }

  // --- Auth Screen Render ---
  return (
    <div className="flex min-h-screen bg-white font-sans text-slate-800">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 sm:px-12 lg:px-20 py-12">
        <div className="max-w-md w-full mx-auto">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-12">
             <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
              <Icons.Folder className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">ScholaFile</span>
          </div>

          <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            {isLoginMode ? 'Welcome Back!' : 'Ready to start your success story?'}
          </h2>
          <p className="text-slate-500 mb-10 text-lg">
            {isLoginMode 
              ? 'Please enter your details to sign in.' 
              : 'Signup to our website and start leafing through your favorite literature today!'}
          </p>

          {authError && (
            <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
              {authError}
            </div>
          )}

          <form onSubmit={isLoginMode ? handleLogin : handleSignup} className="space-y-6">
            {!isLoginMode && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full name</label>
                <input
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full py-2 border-b border-slate-300 focus:border-brand-500 outline-none transition-colors bg-transparent placeholder-slate-400 text-slate-900"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                {isLoginMode ? 'Email or Username' : 'Email'}
              </label>
              <input
                type="text"
                value={authIdentifier}
                onChange={(e) => setAuthIdentifier(e.target.value)}
                placeholder={isLoginMode ? "Username or Email" : "janedoe@mail.com"}
                className="w-full py-2 border-b border-slate-300 focus:border-brand-500 outline-none transition-colors bg-transparent placeholder-slate-400 text-slate-900"
              />
            </div>

            {!isLoginMode && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1 text-brand-500">Campus or College</label>
                <input
                  type="text"
                  value={authCampus}
                  onChange={(e) => setAuthCampus(e.target.value)}
                  placeholder="e.g. Sumacab Campus"
                  className="w-full py-2 border-b-2 border-brand-400 outline-none bg-transparent text-slate-900"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Password</label>
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-2 border-b border-slate-300 focus:border-brand-500 outline-none transition-colors bg-transparent placeholder-slate-400 text-slate-900"
              />
            </div>

            {!isLoginMode && (
              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="terms" className="rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
                <label htmlFor="terms" className="text-sm text-slate-400">
                  I agree to the <span className="text-brand-500 font-medium cursor-pointer">Terms & Conditions</span>
                </label>
              </div>
            )}

            <div className="pt-6">
              <button
                type="submit"
                className="bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 px-10 rounded-full shadow-lg shadow-brand-100 transition-all transform hover:-translate-y-0.5"
              >
                {isLoginMode ? 'Sign In' : 'Sign up'}
              </button>
            </div>
          </form>

          <div className="mt-8 text-sm text-slate-500">
            {isLoginMode ? (
              <>
                Don't have an account?{' '}
                <button onClick={() => setIsLoginMode(false)} className="text-brand-600 font-semibold hover:underline">
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button onClick={() => setIsLoginMode(true)} className="text-brand-600 font-semibold hover:underline">
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-50 relative items-center justify-center overflow-hidden">
        {/* Abstract shapes/Illustration Placeholder since we can't load the exact image assets */}
        <div className="relative w-full h-full flex items-center justify-center p-20">
            {/* Using an abstract representation of the provided image vibe */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#0ea5e9_1px,transparent_1px)] [background-size:16px_16px]"></div>
            
            <div className="relative z-10 w-full max-w-lg aspect-[4/5]">
               {/* This is a CSS art approximation of a student/reading context */}
               <div className="absolute top-10 right-10 w-32 h-32 bg-orange-200 rounded-full blur-3xl opacity-60"></div>
               <div className="absolute bottom-20 left-10 w-40 h-40 bg-blue-200 rounded-full blur-3xl opacity-60"></div>
               
               <img 
                 src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop" 
                 alt="Student Reading"
                 className="w-full h-full object-cover rounded-3xl shadow-2xl transform rotate-[-2deg] border-8 border-white"
               />

               <div className="absolute -bottom-8 -right-8 bg-white p-6 rounded-2xl shadow-xl max-w-xs transform rotate-3">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                      <Icons.BookOpen className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-slate-800">Knowledge Base</span>
                  </div>
                  <p className="text-xs text-slate-500">Access thousands of academic resources organized just for you.</p>
               </div>
            </div>
        </div>
      </div>
    </div>
  );
}

export default App;