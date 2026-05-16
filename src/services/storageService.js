import { ref, uploadBytesResumable, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { storage } from './firebase';

export const uploadFile = (file, path, onProgress) => {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);
    uploadTask.on('state_changed',
      (snapshot) => { if (onProgress) onProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100); },
      (error) => reject(error),
      async () => { const url = await getDownloadURL(uploadTask.snapshot.ref); resolve(url); }
    );
  });
};

export const deleteFile = async (path) => {
  try { await deleteObject(ref(storage, path)); } catch (error) { console.error('Error deleting file:', error); throw error; }
};

export const listFiles = async (path = '') => {
  try {
    const listRef = ref(storage, path);
    const result = await listAll(listRef);
    const files = await Promise.all(result.items.map(async (item) => {
      const url = await getDownloadURL(item);
      return { name: item.name, fullPath: item.fullPath, url };
    }));
    const folders = result.prefixes.map((prefix) => ({ name: prefix.name, fullPath: prefix.fullPath }));
    return { files, folders };
  } catch (error) { console.error('Error listing files:', error); throw error; }
};

export const getFileUrl = async (path) => {
  try { return await getDownloadURL(ref(storage, path)); } catch (error) { console.error('Error getting file URL:', error); throw error; }
};
