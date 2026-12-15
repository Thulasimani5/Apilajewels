import React, { useState, useMemo, useContext } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import CategoryContext from '../context/CategoryContext';
import { sortJewelleryTypes } from '../utils/filterConstants';

/* ── Filter options ── */
const COLOUR_OPTIONS = ['Gold', 'Silver', 'Rose Gold', 'Emerald Green', 'Ruby Red', 'Mehndi Polish'];
const PRICE_OPTIONS = ['Under ₹1000', '₹1000 - ₹2000', '₹2000 - ₹3000', 'Above ₹3000'];
const OCCASION_OPTIONS = ['Bridal Set', 'Bridal Maid', 'Designer', 'Reception', 'Party Wear', 'Small Jewel'];
const STONE_OPTIONS = ["Crystal", "Sapphire", "Pink Morganite", "Ruby", "Emerald", "Jade", "Kemp Stone", "Pearl", "Moissanite Stone", "Basra Pearl", "Kundan", "Glass Beads", "AD Stone", "Cubic Zirconia", "Amethyst", "Amber", "Pink Topaz", "Navarathna", "Polki Stone", "Polki Diamond", "Rose Quartz", "Green Onyx"];
const STONE_COLOUR_OPTIONS = ["Clear", "Blue", "Pink", "Red", "Green", "Yellow", "White", "Gold", "Various", "Violete", "Orange", "Black", "Purple", "Silver"];
const ACCESSORY_OPTIONS = ['Hip Belt', 'Ear Rings', 'Matha Patti', 'Tikka', 'Ear Chain', 'Ring', 'Ring Bracelet', 'Hair Accessories', 'Bracelet', 'Others'];

/* ── Collapsible filter section ── */
const FilterSection = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div style={{ borderBottom: '1px solid #EBEBEB' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        <span style={{
          fontFamily: 'var(--f-gotham-b, sans-serif)',
          fontSize: '11px',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: '#1A1A1A',
        }}>
          {title}
        </span>
        {isOpen
          ? <ChevronUp size={15} color="#888" />
          : <ChevronDown size={15} color="#888" />
        }
      </button>

      {isOpen && (
        <div style={{ padding: '0 20px 12px' }}>
          {children}
        </div>
      )}
    </div>
  );
};

/* ── Checkbox item ── */
const CheckboxItem = ({ label, checked, onChange }) => (
  <label style={{
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '7px 0',
    cursor: 'pointer',
  }}>
    {/* Custom checkbox */}
    <div style={{
      width: '14px',
      height: '14px',
      borderRadius: '2px',
      border: checked ? '1.5px solid #2563EB' : '1.5px solid #AAAAAA',
      background: checked ? '#2563EB' : '#fff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      transition: 'all 0.15s ease',
    }}>
      {checked && (
        <svg width="8" height="6" viewBox="0 0 10 8" fill="none">
          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>

    <span style={{
      fontFamily: 'var(--f-gotham-b, sans-serif)',
      fontSize: '11px',
      fontWeight: checked ? '600' : 'normal',
      textTransform: 'uppercase',
      letterSpacing: '0.07em',
      color: checked ? '#2563EB' : '#1A1A1A',
      transition: 'color 0.15s ease',
      textDecoration: checked ? 'underline' : 'none',
    }}>
      {label}
    </span>

    <input type="checkbox" checked={checked} onChange={onChange} style={{ display: 'none' }} />
  </label>
);


/* ═══════════════════════════════════════════════
   FilterSidebar — desktop left panel
   ═══════════════════════════════════════════════ */
const FilterSidebar = ({ activeFilters, onFilterChange, products = [] }) => {
  const { categories } = useContext(CategoryContext);

  const categoryOptions = useMemo(() => categories.filter(c => c.showInSection !== 'type').map(c => c.name), [categories]);
  const typeOptions = useMemo(() => {
    const opts = categories
      .filter(c => c.showInSection === 'type' && c.name?.toLowerCase() !== 'accessories')
      .map(c => c.name);
    return sortJewelleryTypes(opts);
  }, [categories]);

  /* ── Toggle a filter value ── */
  const toggleFilter = (section, value) => {
    const current = activeFilters[section] || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onFilterChange({ ...activeFilters, [section]: updated });
  };

  /* ── Clear all filters ── */
  const clearAll = () => {
    onFilterChange({
      Colour: [],
      Type: [],
      Price: [],
      Occasion: [],
      Category: [],
      StoneName: [],
      StoneColour: [],
      AccessoryType: [],
    });
  };

  /* ── Total selected count ── */
  const totalSelected = Object.values(activeFilters).reduce(
    (sum, arr) => sum + (arr?.length || 0), 0
  );

  const [banglesDropdownOpen, setBanglesDropdownOpen] = useState(false);
  const [tikkaDropdownOpen, setTikkaDropdownOpen] = useState(false);

  /* ── Render a standard filter section ── */
  const renderSection = (title, sectionKey, options, defaultOpen = false) => (
    <FilterSection title={title} defaultOpen={defaultOpen || (activeFilters[sectionKey]?.length > 0)}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {options.map(option => {
          const isBangles = sectionKey === 'Type' && option.toLowerCase() === 'bangles';
          const isTikka = sectionKey === 'AccessoryType' && option.toLowerCase() === 'tikka';
          if (isBangles || isTikka) {
            const isOpen = isBangles ? banglesDropdownOpen : tikkaDropdownOpen;
            const toggleOpen = isBangles
              ? () => setBanglesDropdownOpen(prev => !prev)
              : () => setTikkaDropdownOpen(prev => !prev);
            const subtypeKey = isBangles ? 'BangleSubtype' : 'TikkaSubtype';
            return (
              <div key={option} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <CheckboxItem
                    label={option}
                    checked={activeFilters[sectionKey]?.includes(option) || false}
                    onChange={() => toggleFilter(sectionKey, option)}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleOpen();
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '4px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease'
                    }}
                    aria-label={isBangles ? 'Toggle Bangles Subtypes' : 'Toggle Tikka Subtypes'}
                  >
                    <ChevronDown size={14} color="#888" />
                  </button>
                </div>
                {isOpen && (
                  <div style={{ paddingLeft: '24px', display: 'flex', flexDirection: 'column' }}>
                    {['GOLD', 'AD'].map(sub => (
                      <CheckboxItem
                        key={sub}
                        label={sub}
                        checked={activeFilters[subtypeKey]?.includes(sub) || false}
                        onChange={() => toggleFilter(subtypeKey, sub)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <CheckboxItem
              key={option}
              label={option}
              checked={activeFilters[sectionKey]?.includes(option) || false}
              onChange={() => toggleFilter(sectionKey, option)}
            />
          );
        })}
      </div>
    </FilterSection>
  );

  return (
    <aside style={{
      width: '240px',
      flexShrink: 0,
      background: '#fff',
      borderRight: '1px solid #EBEBEB',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'auto',
    }}>
      {/* ── Header ── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 20px',
        borderBottom: '1px solid #EBEBEB',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Filter icon */}
          <svg width="14" height="12" viewBox="0 0 14 12" fill="none">
            <path d="M1 1h12M3 6h8M5 11h4" stroke="#1A1A1A" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span style={{
            fontFamily: 'var(--f-gotham-b, sans-serif)',
            fontSize: '11px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: '#1A1A1A',
          }}>
            Filter
          </span>
        </div>
        {totalSelected > 0 && (
          <button
            onClick={clearAll}
            style={{
              fontFamily: 'var(--f-gotham-b, sans-serif)',
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#A56D7A',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Clear All
          </button>
        )}
      </div>

      {/* ── Filter Sections ── */}
      <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
        {renderSection('Category', 'Category', categoryOptions, true)}
        {renderSection('Jewellery Type', 'Type', typeOptions, true)}
        {renderSection('Accessories', 'AccessoryType', ACCESSORY_OPTIONS, true)}
        {renderSection('Occasion', 'Occasion', OCCASION_OPTIONS, true)}
        {renderSection('Price', 'Price', PRICE_OPTIONS)}
        {renderSection('Color', 'Colour', COLOUR_OPTIONS)}
        {renderSection('Stone Color', 'StoneColour', STONE_COLOUR_OPTIONS)}
        {renderSection('Stone', 'StoneName', STONE_OPTIONS)}
        <div style={{ height: '24px' }} />
      </div>
    </aside>
  );
};

export default FilterSidebar;
