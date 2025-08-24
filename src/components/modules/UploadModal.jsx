import { useState, useEffect } from 'react';

const UploadModal = ({ isOpen, onClose, onSave, moduleId, itemToEdit }) => {
  const [fileTitle, setFileTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (itemToEdit) {
      setFileTitle(itemToEdit.title);
      // Can't pre-populate file input for security reasons
    } else {
      setFileTitle('');
      setSelectedFile(null);
    }
    setError('');
  }, [itemToEdit]);

  const handleFileChange = e => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = e => {
    e.preventDefault();

    if (!fileTitle.trim()) {
      setError('File title cannot be empty.');
      return;
    }

    if (!itemToEdit && !selectedFile) {
        setError('Please select a file to upload.');
        return;
    }

    onSave({
      id: itemToEdit ? itemToEdit.id : Date.now().toString(),
      moduleId,
      type: 'file',
      title: fileTitle.trim(),
      fileName: itemToEdit ? itemToEdit.fileName : selectedFile.name,
      fileSize: itemToEdit ? itemToEdit.fileSize : selectedFile.size,
      fileType: itemToEdit ? itemToEdit.fileType : selectedFile.type,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{itemToEdit ? 'Edit file' : 'Upload file'}</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <p className="error-message">{error}</p>}
            <div className="form-group">
              <label htmlFor="file-title">File title</label>
              <input
                id="file-title"
                type="text"
                value={fileTitle}
                onChange={e => setFileTitle(e.target.value)}
                placeholder="File title"
                className="form-input"
                autoFocus
              />
            </div>
            {!itemToEdit && (
              <div className="form-group">
                <label htmlFor="file-upload">Select file</label>
                <input
                  id="file-upload"
                  type="file"
                  onChange={handleFileChange}
                  className="file-input"
                />
              </div>
            )}
            {selectedFile && (
              <div className="selected-file">
                <span className="file-name">{selectedFile.name}</span>
                <span className="file-size">
                  ({Math.round(selectedFile.size / 1024)} KB)
                </span>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-create"
              disabled={!fileTitle.trim() || (!itemToEdit && !selectedFile)}
            >
              {itemToEdit ? 'Save changes' : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;