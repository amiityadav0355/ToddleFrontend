import { useState, useEffect } from 'react';

const ModuleModal = ({ isOpen, onClose, onSave, module = null }) => {
  const [moduleName, setModuleName] = useState('');
  const [error, setError] = useState('');

  // Use useEffect to set initial state when the modal is opened for editing
  useEffect(() => {
    if (module) {
      setModuleName(module.name);
    } else {
      setModuleName('');
    }
    setError(''); // Clear error on open
  }, [module, isOpen]);

  const handleSubmit = e => {
    e.preventDefault();

    if (!moduleName.trim()) {
      setError('Module name cannot be empty.');
      return; // Stop the function if the name is empty
    }

    onSave({
      id: module ? module.id : Date.now().toString(),
      name: moduleName.trim(),
    });
    
    // Reset state and close modal on successful save
    setModuleName('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{module ? 'Edit module' : 'Create new module'}</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <p className="error-message">{error}</p>}
            <div className="form-group">
              <label htmlFor="module-name">Module name</label>
              <input
                id="module-name"
                type="text"
                value={moduleName}
                onChange={e => setModuleName(e.target.value)}
                placeholder="Introduction to Trigonometry"
                className="form-input"
                autoFocus
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-create"
              disabled={!moduleName.trim()} // Disable the button when the input is empty
            >
              {module ? 'Save changes' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModuleModal;