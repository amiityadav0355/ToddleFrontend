import { useState, forwardRef, useEffect } from 'react'; // Add useEffect here
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

import ModuleItem from './ModuleItem';

const ModuleCard = forwardRef(({
  module,
  onEdit,
  onDelete,
  items = [],
  onAddItem,
  onDeleteItem,
  onEditItem,
  isSearchMode,
}, ref) => {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(!isSearchMode);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: module.id, data: { type: 'module' } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1 : 'auto',
  };

  const moduleItems = items.filter(item => item.moduleId === module.id);

  const toggleOptions = e => {
    e.stopPropagation();
    setIsOptionsOpen(!isOptionsOpen);
  };

  const toggleExpanded = () => {
    if (!isSearchMode) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleEdit = () => {
    onEdit(module);
    setIsOptionsOpen(false);
  };

  const handleDelete = () => {
    onDelete(module.id);
    setIsOptionsOpen(false);
  };

  const toggleAddMenu = e => {
    e.stopPropagation();
    setIsAddMenuOpen(!isAddMenuOpen);
  };

  const handleAddClick = type => {
    onAddItem(module.id, type);
    setIsAddMenuOpen(false);
  };

  useEffect(() => {
    setIsExpanded(!isSearchMode);
  }, [isSearchMode]);

  return (
    <div
      className="module-card-container"
      ref={setNodeRef}
      style={style}
      id={module.id}
    >
      <div className="module-card" onClick={toggleExpanded}>
        <div className="module-content">
          <div className="module-drag-handle" {...attributes} {...listeners}>
            <span className="icon-drag">☰</span>
          </div>
          <div className="module-info">
            <h3 className="module-title">{module.name}</h3>
            <p className="module-subtitle">
              {moduleItems.length === 0
                ? 'Add items to this module'
                : `${moduleItems.length} item${moduleItems.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>
        <div className="module-actions">
          <button className="btn-options" onClick={toggleOptions}>
            <span className="options-icon">⋮</span>
          </button>
          {isOptionsOpen && (
            <div className="options-menu">
              <button className="option-item" onClick={handleEdit}>
                <span className="option-icon">✏️</span>
                Edit module name
              </button>
              <button className="option-item delete" onClick={handleDelete}>
                <span className="option-icon">🗑️</span>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      {isExpanded && (
        <div className="module-content-expanded">
          <SortableContext
            items={moduleItems.map(item => item.id)}
            strategy={verticalListSortingStrategy}
          >
            {moduleItems.length === 0 ? (
              <div className="empty-module-content">
                <p className="empty-module-message">
                  No content added to this module yet.
                </p>
              </div>
            ) : (
              <div className="module-items-list">
                {moduleItems.map(item => (
                  <ModuleItem
                    key={item.id}
                    item={item}
                    onDelete={onDeleteItem}
                    onEdit={onEditItem}
                  />
                ))}
              </div>
            )}
            <div className="add-item-container">
              <button className="add-item-button" onClick={toggleAddMenu}>
                <span className="add-icon">+</span> Add item
              </button>
              {isAddMenuOpen && (
                <div className="add-item-menu">
                  <button
                    className="add-item-option"
                    onClick={() => handleAddClick('link')}
                  >
                    <span className="item-icon">🔗</span>
                    Add a link
                  </button>
                  <button
                    className="add-item-option"
                    onClick={() => handleAddClick('file')}
                  >
                    <span className="item-icon">⬆️</span>
                    Upload file
                  </button>
                </div>
              )}
            </div>
          </SortableContext>
        </div>
      )}
    </div>
  );
});

export default ModuleCard;