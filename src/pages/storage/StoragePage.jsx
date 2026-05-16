import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, Trash2, FolderOpen, Image, File, HardDrive, ArrowLeft } from 'lucide-react';
import { listFiles, uploadFile, deleteFile } from '../../services/storageService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatFileSize } from '../../utils/formatters';
import toast from 'react-hot-toast';

const StoragePage = () => {
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchFiles = async (path = '') => {
    try {
      setLoading(true);
      const result = await listFiles(path);
      setFiles(result.files); setFolders(result.folders);
    } catch { toast.error('Failed to load files'); setFiles([]); setFolders([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetchFiles(currentPath); }, [currentPath]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setUploadProgress(0);
    try {
      const path = currentPath ? `${currentPath}/${file.name}` : file.name;
      await uploadFile(file, path, setUploadProgress);
      toast.success('Uploaded');
      fetchFiles(currentPath);
    } catch { toast.error('Upload failed'); } finally { setUploading(false); }
  };

  const handleDelete = async () => {
    try { await deleteFile(deleteTarget.fullPath); toast.success('Deleted'); fetchFiles(currentPath); } catch { toast.error('Failed'); }
    finally { setDeleteTarget(null); }
  };

  const isImage = (name) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(name);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-white">Storage</h1><p className="text-sm text-gray-400 mt-1">Manage files and media</p></div>
        <label className="cursor-pointer">
          <Button icon={Upload} loading={uploading} as="span">Upload File</Button>
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
      </div>

      {uploading && uploadProgress > 0 && (
        <Card hover={false} className="!p-3">
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">Uploading...</span>
            <div className="flex-1 bg-white/5 rounded-full h-2"><div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} /></div>
            <span className="text-sm text-primary-400">{Math.round(uploadProgress)}%</span>
          </div>
        </Card>
      )}

      {currentPath && (
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => { const parts = currentPath.split('/'); parts.pop(); setCurrentPath(parts.join('/')); }}>
          Back
        </Button>
      )}

      {loading ? <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">{[1,2,3,4,5,6].map(i => <CardSkeleton key={i} />)}</div> : (
        files.length === 0 && folders.length === 0 ? (
          <EmptyState title="No files" description="Upload files to get started." icon={HardDrive} />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {folders.map((f, i) => (
              <motion.div key={f.fullPath} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                <Card className="!p-4 text-center cursor-pointer" onClick={() => setCurrentPath(f.fullPath)}>
                  <FolderOpen size={32} className="text-yellow-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-300 truncate">{f.name}</p>
                </Card>
              </motion.div>
            ))}
            {files.map((f, i) => (
              <motion.div key={f.fullPath} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (i + folders.length) * 0.03 }}>
                <Card className="!p-3 group relative">
                  {isImage(f.name) ? (
                    <img src={f.url} alt={f.name} className="w-full h-24 object-cover rounded-lg mb-2" />
                  ) : (
                    <div className="w-full h-24 bg-white/[0.03] rounded-lg mb-2 flex items-center justify-center"><File size={28} className="text-gray-500" /></div>
                  )}
                  <p className="text-xs text-gray-300 truncate">{f.name}</p>
                  <button onClick={() => setDeleteTarget(f)} className="absolute top-2 right-2 p-1.5 bg-red-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Trash2 size={12} className="text-red-400" />
                  </button>
                </Card>
              </motion.div>
            ))}
          </div>
        )
      )}

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete File" message={`Delete "${deleteTarget?.name}"?`} confirmText="Delete" />
    </div>
  );
};

export default StoragePage;
