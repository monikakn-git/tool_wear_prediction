import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ToolImageContext } from './toolImageContext';

const DATABASE_NAME = 'smarttool-operations';
const DATABASE_VERSION = 1;
const STORE_NAME = 'tool-images';
const ACTIVE_IMAGE_KEY = 'active';

function openDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Persistent image storage is unavailable in this browser.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open image storage.'));
    request.onblocked = () => reject(new Error('Image storage is blocked by another browser connection.'));
  });
}

async function readStoredImage() {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).get(ACTIVE_IMAGE_KEY);
    let storedImage = null;
    request.onsuccess = () => {
      storedImage = request.result || null;
    };
    request.onerror = () => {
      database.close();
      reject(request.error || new Error('Could not read the saved tool image.'));
    };
    transaction.oncomplete = () => {
      database.close();
      resolve(storedImage);
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error('Could not read the saved tool image.'));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error('Reading the saved tool image was interrupted.'));
    };
  });
}

async function writeStoredImage(imageRecord) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put({
      blob: imageRecord.file,
      fileName: imageRecord.file.name,
      fileType: imageRecord.file.type,
      lastModified: imageRecord.file.lastModified,
      identificationResult: imageRecord.identificationResult,
      inspectionResult: imageRecord.inspectionResult,
    }, ACTIVE_IMAGE_KEY);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error('Could not save the tool image.'));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error('Saving the tool image was interrupted.'));
    };
  });
}

async function deleteStoredImage() {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(ACTIVE_IMAGE_KEY);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error('Could not remove the saved tool image.'));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error('Removing the saved tool image was interrupted.'));
    };
  });
}

export function ToolImageProvider({ children }) {
  const [imageRecord, setImageRecord] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState(null);
  const imageRecordRef = useRef(null);
  const storageQueue = useRef(Promise.resolve());
  const updateImageRecord = useCallback((nextRecord) => {
    imageRecordRef.current = nextRecord;
    setImageRecord(nextRecord);
  }, []);
  const queueStorageOperation = useCallback((operation) => {
    const queuedOperation = storageQueue.current.then(operation);
    storageQueue.current = queuedOperation.catch(() => {});
    return queuedOperation;
  }, []);

  useEffect(() => {
    let active = true;
    readStoredImage()
      .then((storedImage) => {
        if (!active || !storedImage) return;
        if (!(storedImage.blob instanceof Blob) || !storedImage.fileName) {
          throw new Error('The saved tool image record is invalid. Remove it and upload the image again.');
        }

        const file = new File([storedImage.blob], storedImage.fileName, {
          type: storedImage.fileType || storedImage.blob.type,
          lastModified: storedImage.lastModified || Date.now(),
        });
        updateImageRecord({
          file,
          identificationResult: storedImage.identificationResult || null,
          inspectionResult: storedImage.inspectionResult || null,
        });
      })
      .catch((error) => {
        if (active) setStorageError(`Saved image could not be restored: ${error.message}`);
      })
      .finally(() => {
        if (active) setStorageReady(true);
      });

    return () => {
      active = false;
    };
  }, [updateImageRecord]);

  useEffect(() => {
    if (!imageRecord?.file) {
      setPreviewUrl(null);
      return undefined;
    }

    const url = URL.createObjectURL(imageRecord.file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageRecord?.file]);

  const persistRecord = useCallback(async (nextRecord) => {
    setStorageError(null);
    try {
      await queueStorageOperation(() => writeStoredImage(nextRecord));
    } catch (error) {
      const message = `Image is available for this visit but could not be saved: ${error.message}`;
      setStorageError(message);
      throw new Error(message);
    }
  }, [queueStorageOperation]);

  const saveImage = useCallback(async (file) => {
    const nextRecord = {
      file,
      identificationResult: null,
      inspectionResult: null,
    };
    updateImageRecord(nextRecord);
    await persistRecord(nextRecord);
  }, [persistRecord, updateImageRecord]);

  const saveIdentificationResult = useCallback(async (identificationResult, expectedFile) => {
    const currentRecord = imageRecordRef.current;
    if (!currentRecord?.file) throw new Error('Upload a tool image before saving its analysis.');
    if (expectedFile && currentRecord.file !== expectedFile) {
      throw new Error('The selected image changed while analysis was running. The result was not saved.');
    }
    const nextRecord = { ...currentRecord, identificationResult };
    updateImageRecord(nextRecord);
    await persistRecord(nextRecord);
  }, [persistRecord, updateImageRecord]);

  const saveInspectionResult = useCallback(async (inspectionResult, expectedFile) => {
    const currentRecord = imageRecordRef.current;
    if (!currentRecord?.file) throw new Error('Upload a tool image before saving its inspection.');
    if (expectedFile && currentRecord.file !== expectedFile) {
      throw new Error('The selected image changed while inspection was running. The result was not saved.');
    }
    const nextRecord = { ...currentRecord, inspectionResult };
    updateImageRecord(nextRecord);
    await persistRecord(nextRecord);
  }, [persistRecord, updateImageRecord]);

  const removeImage = useCallback(async () => {
    setStorageError(null);
    const recordToRemove = imageRecordRef.current;
    try {
      await queueStorageOperation(deleteStoredImage);
      if (imageRecordRef.current === recordToRemove) updateImageRecord(null);
    } catch (error) {
      const removedFromSession = imageRecordRef.current === recordToRemove;
      if (removedFromSession) updateImageRecord(null);
      const message = removedFromSession
        ? `Image was removed from this visit, but its saved copy could not be deleted: ${error.message}`
        : `The previous saved image could not be deleted: ${error.message}`;
      setStorageError(message);
      throw new Error(message);
    }
  }, [queueStorageOperation, updateImageRecord]);

  const value = useMemo(() => ({
    file: imageRecord?.file || null,
    previewUrl,
    identificationResult: imageRecord?.identificationResult || null,
    inspectionResult: imageRecord?.inspectionResult || null,
    storageReady,
    storageError,
    saveImage,
    saveIdentificationResult,
    saveInspectionResult,
    removeImage,
  }), [
    imageRecord,
    previewUrl,
    storageReady,
    storageError,
    saveImage,
    saveIdentificationResult,
    saveInspectionResult,
    removeImage,
  ]);

  return (
    <ToolImageContext.Provider value={value}>
      {children}
    </ToolImageContext.Provider>
  );
}
