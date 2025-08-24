import { useState, useEffect } from 'react';

const LinkModal = ({ isOpen, onClose, onSave, moduleId, itemToEdit }) => {
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (itemToEdit) {
      setLinkTitle(itemToEdit.title);
      setLinkUrl(itemToEdit.url);
    } else {
      setLinkTitle('');
      setLinkUrl('');
    }
    setError('');
  }, [itemToEdit]);

  const isValidUrl = urlString => {
    try {
      return Boolean(new URL(urlString));
    } catch (e) {
      return false;
    }
  };

  const handleSubmit = e => {
    e.preventDefault();

    if (!linkTitle.trim()) {
      setError('Link title cannot be empty.');
      return;
    }

    if (!isValidUrl(linkUrl.trim())) {
      setError('Please enter a valid URL.');
      return;
    }

    onSave({
      id: itemToEdit ? itemToEdit.id : Date.now().toString(),
      moduleId,
      type: 'link',
      title: linkTitle.trim(),
      url: linkUrl.trim(),
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{itemToEdit ? 'Edit link' : 'Add a link'}</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <p className="error-error">{error}</p>}
            <div className="form-group">
              <label htmlFor="link-title">Link title</label>
              <input
                id="link-title"
                type="text"
                value={linkTitle}
                onChange={e => setLinkTitle(e.target.value)}
                placeholder="Link title"
                className="form-input"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="link-url">URL</label>
              <input
                id="link-url"
                type="text"
                value={linkUrl}
                onChange={e => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="form-input"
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
            >
              {itemToEdit ? 'Save changes' : 'Add link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LinkModal;