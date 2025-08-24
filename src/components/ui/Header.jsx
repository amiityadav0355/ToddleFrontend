import { useState } from 'react';

const Header = ({ onAddClick, onSearch }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSearchChange = (e) => {
    setInputValue(e.target.value);
    onSearch(e.target.value);
  };

  return (
    <header className="header">
      <div className="header-logo">
        <h1>Course Builder</h1>
      </div>
      <div className="header-actions">
        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="Search..."
            value={inputValue}
            onChange={handleSearchChange}
          />
        </div>
        <button className="btn-add-module" onClick={() => onAddClick('module')}>
          Add a module
        </button>
      </div>
    </header>
  );
};

export default Header;