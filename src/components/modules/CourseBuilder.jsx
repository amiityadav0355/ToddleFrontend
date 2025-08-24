import { useState, useRef, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { arrayMove } from '@dnd-kit/sortable';

import EmptyState from '../ui/EmptyState';
import Header from '../ui/Header';
import Outline from './Outline';

import LinkModal from './LinkModal';
import ModuleCard from './ModuleCard';
import ModuleModal from './ModuleModal';
import UploadModal from './UploadModal';

const CourseBuilder = () => {
  const [modules, setModules] = useState([]);
  const [items, setItems] = useState([]);
  const moduleRefs = useRef([]);
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Current items for editing
  const [currentModule, setCurrentModule] = useState(null);
  const [currentModuleId, setCurrentModuleId] = useState(null);
  const [currentLinkItem, setCurrentLinkItem] = useState(null);
  const [currentFileItem, setCurrentFileItem] = useState(null);

  // Dnd-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Intersection Observer for outline highlighting
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveModuleId(entry.target.id);
          }
        });
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );

    moduleRefs.current.forEach(ref => {
      if (ref) {
        observer.observe(ref);
      }
    });

    return () => {
      moduleRefs.current.forEach(ref => {
        if (ref) {
          observer.unobserve(ref);
        }
      });
    };
  }, [modules, searchQuery]);

  // Handlers for adding and deleting
  const handleAddClick = type => {
    switch (type) {
      case 'module':
        setCurrentModule(null);
        setIsModuleModalOpen(true);
        break;
      default:
        break;
    }
  };

  const handleCloseModuleModal = () => {
    setIsModuleModalOpen(false);
    setCurrentModule(null);
  };

  const handleCloseLinkModal = () => {
    setIsLinkModalOpen(false);
    setCurrentModuleId(null);
    setCurrentLinkItem(null);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
    setCurrentModuleId(null);
    setCurrentFileItem(null);
  };

  // Module Handlers
  const handleSaveModule = module => {
    if (currentModule) {
      setModules(modules.map(m => (m.id === module.id ? module : m)));
    } else {
      setModules([...modules, module]);
    }
    setIsModuleModalOpen(false);
    setCurrentModule(null);
  };

  const handleEditModule = module => {
    setCurrentModule(module);
    setIsModuleModalOpen(true);
  };

  const handleDeleteModule = moduleId => {
    setModules(modules.filter(module => module.id !== moduleId));
    setItems(items.filter(item => item.moduleId !== moduleId));
  };

  // Item Handlers
  const handleAddItem = (moduleId, type) => {
    setCurrentModuleId(moduleId);
    if (type === 'link') {
      setIsLinkModalOpen(true);
    } else if (type === 'file') {
      setIsUploadModalOpen(true);
    }
  };

  const handleSaveLink = linkItem => {
    if (currentLinkItem) {
      setItems(items.map(item => (item.id === linkItem.id ? linkItem : item)));
    } else {
      setItems([...items, linkItem]);
    }
    setIsLinkModalOpen(false);
    setCurrentModuleId(null);
    setCurrentLinkItem(null);
  };

  const handleSaveUpload = fileItem => {
    if (currentFileItem) {
      setItems(items.map(item => (item.id === fileItem.id ? fileItem : item)));
    } else {
      setItems([...items, fileItem]);
    }
    setIsUploadModalOpen(false);
    setCurrentModuleId(null);
    setCurrentFileItem(null);
  };

  const handleDeleteItem = itemId => {
    setItems(items.filter(item => item.id !== itemId));
  };

  const handleEditItem = item => {
    if (item.type === 'link') {
      setCurrentLinkItem(item);
      setCurrentModuleId(item.moduleId);
      setIsLinkModalOpen(true);
    } else if (item.type === 'file') {
      setCurrentFileItem(item);
      setCurrentModuleId(item.moduleId);
      setIsUploadModalOpen(true);
    }
  };

  // Drag and Drop Handlers
  const handleDragEnd = event => {
    const { active, over } = event;

    if (!over) return;

    // Handle module reordering
    if (active.data.current.type === 'module') {
      const oldIndex = modules.findIndex(m => m.id === active.id);
      const newIndex = modules.findIndex(m => m.id === over.id);
      setModules(currentModules => arrayMove(currentModules, oldIndex, newIndex));
      return;
    }

    // Handle item reordering and moving across modules
    if (active.data.current.type === 'item') {
      const oldItem = items.find(item => item.id === active.id);
      const overId = over.id;
      const overIsModule = modules.some(m => m.id === overId);
      const overIsItem = items.some(i => i.id === overId);

      // Same module reordering
      if (overIsItem && oldItem.moduleId === items.find(i => i.id === overId).moduleId) {
        const oldModuleItems = items.filter(item => item.moduleId === oldItem.moduleId);
        const newModuleItems = arrayMove(oldModuleItems, oldModuleItems.findIndex(i => i.id === active.id), oldModuleItems.findIndex(i => i.id === overId));
        const newItems = items.filter(item => item.moduleId !== oldItem.moduleId).concat(newModuleItems);
        setItems(newItems);
      }
      // Moving to a new module
      else if (overIsItem || overIsModule) {
        let newModuleId = overIsModule ? overId : items.find(i => i.id === overId).moduleId;
        const newItems = items.map(item => {
          if (item.id === active.id) {
            return { ...item, moduleId: newModuleId };
          }
          return item;
        });
        // We can sort items within the new module here if needed
        setItems(newItems);
      }
    }
  };

  // Map modules with their items for a complete data structure
  const mappedModules = modules.map(module => ({
    ...module,
    items: items.filter(item => item.moduleId === module.id)
  }));

  // Search Functionality
  const filteredModules = mappedModules.reduce((acc, module) => {
    const matchingItems = module.items.filter(item =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.fileName && item.fileName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.url && item.url.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const moduleMatches = module.name.toLowerCase().includes(searchQuery.toLowerCase());

    if (moduleMatches || matchingItems.length > 0) {
      acc.push({
        ...module,
        items: searchQuery ? matchingItems : module.items,
      });
    }

    return acc;
  }, []);

  const modulesToDisplay = searchQuery ? filteredModules : mappedModules;

  return (
    <div className="course-builder">
      <Header onAddClick={handleAddClick} onSearch={setSearchQuery} />
      <div className="builder-main">
        <div className="builder-content">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            {modulesToDisplay.length === 0 ? (
              <EmptyState />
            ) : (
              <>
                <div className="module-list">
                  <SortableContext
                    items={modulesToDisplay.map(m => m.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {modulesToDisplay.map((module, index) => (
                      <ModuleCard
                        key={module.id}
                        module={module}
                        items={items}
                        onEdit={handleEditModule}
                        onDelete={handleDeleteModule}
                        onAddItem={handleAddItem}
                        onDeleteItem={handleDeleteItem}
                        onEditItem={handleEditItem}
                        isSearchMode={searchQuery !== ''}
                        ref={el => (moduleRefs.current[index] = el)}
                      />
                    ))}
                  </SortableContext>
                </div>
                <Outline
                  modules={modulesToDisplay}
                  activeModuleId={activeModuleId}
                  moduleRefs={moduleRefs}
                />
              </>
            )}
          </DndContext>
        </div>
      </div>

      {/* Modals */}
      <ModuleModal
        isOpen={isModuleModalOpen}
        onClose={handleCloseModuleModal}
        onSave={handleSaveModule}
        module={currentModule}
      />
      <LinkModal
        isOpen={isLinkModalOpen}
        onClose={handleCloseLinkModal}
        onSave={handleSaveLink}
        moduleId={currentModuleId}
        itemToEdit={currentLinkItem}
      />
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={handleCloseUploadModal}
        onSave={handleSaveUpload}
        moduleId={currentModuleId}
        itemToEdit={currentFileItem}
      />
    </div>
  );
};

export default CourseBuilder;