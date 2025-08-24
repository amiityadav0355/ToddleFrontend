import React from 'react';

const Outline = ({ modules, activeModuleId, moduleRefs }) => {
  const handleClick = (e, moduleId) => {
    e.preventDefault();
    const moduleElement = moduleRefs.current.find(el => el && el.id === moduleId);
    if (moduleElement) {
      moduleElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="outline-container">
      <h3 className="outline-title">Course Outline</h3>
      <ul className="outline-list">
        {modules.map((module) => (
          <li key={module.id} className={`outline-item ${activeModuleId === module.id ? 'active' : ''}`}>
            <a
              href={`#${module.id}`}
              onClick={e => handleClick(e, module.id)}
            >
              {module.name}
            </a>
            {module.items.length > 0 && (
              <ul className="outline-sublist">
                {module.items.map(item => (
                  <li key={item.id} className="outline-subitem">
                    {item.title}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Outline;