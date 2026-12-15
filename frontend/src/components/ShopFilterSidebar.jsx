import React, { useState } from 'react';

const OCCASION_OPTIONS = ['Bridal Set', 'Bridal Maid', 'Designer', 'Reception', 'Party Wear', 'Small Jewel'];
const PRICE_OPTIONS = ['Under ₹1000', '₹1000 - ₹2000', '₹2000 - ₹3000', 'Above ₹3000'];
const COLOR_OPTIONS = ['Gold', 'Silver', 'Rose Gold', 'Emerald Green', 'Ruby Red', 'Mehndi Polish'];
const STONE_COLOR_OPT = ['Clear', 'Blue', 'Pink', 'Red', 'Green', 'Yellow', 'White', 'Gold', 'Various', 'Orange', 'Black', 'Purple'];
const STONE_OPTIONS = ['Crystal', 'Sapphire', 'Pink Morganite', 'Ruby', 'Emerald', 'Pearl', 'Moissanite Stone', 'AD Stone', 'Kundan', 'Polki Stone', 'Polki Diamond'];
const ACCESSORY_OPTIONS = ['Hip Belt', 'Ear Rings', 'Matha Patti', 'Tikka', 'Ear Chain', 'Ring', 'Ring Bracelet', 'Hair Accessories', 'Bracelet', 'Others'];
const SUBTYPE_OPTIONS = ['GOLD', 'AD'];

const FilterIcon = () => (
  <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
    <rect x="0" y="0" width="16" height="1.5" fill="#000" />
    <rect x="2" y="4.25" width="12" height="1.5" fill="#000" />
    <rect x="5" y="8.5" width="6" height="1.5" fill="#000" />
  </svg>
);

const ChevronIcon = () => (
  <svg width="14" height="8" viewBox="0 0 14 8" fill="none" aria-hidden="true">
    <path d="M1 1l6 6 6-6" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function FilterSection({ title, open, onToggle, children }) {
  return (
    <div className="shop-filter-section">
      <button className="shop-filter-head" onClick={onToggle}>
        <span className="shop-filter-head-text">{title}</span>
        <span className={`shop-filter-arrow${open ? ' open' : ''}`}><ChevronIcon /></span>
      </button>
      {open && <div className="shop-filter-items">{children}</div>}
    </div>
  );
}

function FilterItem({ label, checked, onToggle, extraAction }) {
  return (
    <div className="shop-filter-item-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
      <label className="shop-filter-item" onClick={onToggle} style={{ flex: 1 }}>
        <span className={`shop-filter-cb${checked ? ' checked' : ''}`}>
          {checked && (
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
              <path d="M1 3l2 2 4-4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        <span className="shop-filter-item-text">{label}</span>
      </label>
      {extraAction}
    </div>
  );
}

export default function ShopFilterSidebar({
  open,
  setOpen,
  activeFilters,
  toggle,
  categoryOptions,
  typeOptions
}) {
  const [banglesDropdownOpen, setBanglesDropdownOpen] = useState(false);
  const [tikkaDropdownOpen, setTikkaDropdownOpen] = useState(false);

  const renderExpandableItem = ({
    key,
    label,
    checked,
    onToggleMain,
    isOpen,
    onToggleDropdown,
    subtypeKey,
    ariaLabel
  }) => (
    <div key={key} className="shop-filter-bangles-container">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingRight: 'clamp(24px, 5vw, 78px)'
        }}
      >
        <FilterItem label={label} checked={checked} onToggle={onToggleMain} />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleDropdown();
          }}
          className="shop-filter-sub-arrow"
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0.55,
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            flexShrink: 0
          }}
          aria-label={ariaLabel}
        >
          <ChevronIcon />
        </button>
      </div>
      {isOpen && (
        <div style={{ paddingLeft: '24px' }}>
          {SUBTYPE_OPTIONS.map(sub => (
            <FilterItem
              key={sub}
              label={sub}
              checked={activeFilters[subtypeKey]?.includes(sub)}
              onToggle={() => toggle(subtypeKey, sub)}
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <aside className="shop-filter-panel">
      <div className="shop-filter-header">
        <FilterIcon />
        <span className="shop-topbar-filter-label">Filter</span>
      </div>

      {/* CATEGORY */}
      <FilterSection title="Category" open={open.Category} onToggle={() => setOpen(o => ({ ...o, Category: !o.Category }))}>
        {categoryOptions.map(opt => (
          <FilterItem
            key={opt}
            label={opt}
            checked={activeFilters.Category.includes(opt)}
            onToggle={() => toggle('Category', opt)}
          />
        ))}
      </FilterSection>

      {/* JEWELLERY TYPE — Accessories excluded, lives in its own section below */}
      <FilterSection title="Jewellery Type" open={open.Type} onToggle={() => setOpen(o => ({ ...o, Type: !o.Type }))}>
        {typeOptions
          .filter(opt => opt.toLowerCase() !== 'accessories')
          .map(opt => {
            if (opt.toLowerCase() === 'bangles') {
              return renderExpandableItem({
                key: opt,
                label: opt,
                checked: activeFilters.Type?.includes(opt),
                onToggleMain: () => toggle('Type', opt),
                isOpen: banglesDropdownOpen,
                onToggleDropdown: () => setBanglesDropdownOpen(prev => !prev),
                subtypeKey: 'BangleSubtype',
                ariaLabel: 'Toggle Bangles Sub-options'
              });
            }

            return (
              <FilterItem
                key={opt}
                label={opt}
                checked={activeFilters.Type.includes(opt)}
                onToggle={() => toggle('Type', opt)}
              />
            );
          })}
      </FilterSection>

      {/* ACCESSORIES — standalone section */}
      <FilterSection title="Accessories" open={open.AccessoryType} onToggle={() => setOpen(o => ({ ...o, AccessoryType: !o.AccessoryType }))}>
        {ACCESSORY_OPTIONS.map(opt => {
          if (opt.toLowerCase() === 'tikka') {
            return renderExpandableItem({
              key: opt,
              label: opt.toUpperCase(),
              checked: activeFilters.AccessoryType?.includes(opt),
              onToggleMain: () => toggle('AccessoryType', opt),
              isOpen: tikkaDropdownOpen,
              onToggleDropdown: () => setTikkaDropdownOpen(prev => !prev),
              subtypeKey: 'TikkaSubtype',
              ariaLabel: 'Toggle Tikka Sub-options'
            });
          }

          return (
            <FilterItem
              key={opt}
              label={opt.toUpperCase()}
              checked={activeFilters.AccessoryType?.includes(opt)}
              onToggle={() => toggle('AccessoryType', opt)}
            />
          );
        })}
      </FilterSection>

      {/* OCCASION */}
      <FilterSection title="Occasion" open={open.Occasion} onToggle={() => setOpen(o => ({ ...o, Occasion: !o.Occasion }))}>
        {OCCASION_OPTIONS.map(opt => (
          <FilterItem
            key={opt}
            label={opt}
            checked={activeFilters.Occasion.includes(opt)}
            onToggle={() => toggle('Occasion', opt)}
          />
        ))}
      </FilterSection>

      {/* PRICE */}
      <FilterSection title="Price" open={open.Price} onToggle={() => setOpen(o => ({ ...o, Price: !o.Price }))}>
        {PRICE_OPTIONS.map(opt => (
          <FilterItem
            key={opt}
            label={opt}
            checked={activeFilters.Price.includes(opt)}
            onToggle={() => toggle('Price', opt)}
          />
        ))}
      </FilterSection>

      {/* COLOR */}
      <FilterSection title="Color" open={open.Colour} onToggle={() => setOpen(o => ({ ...o, Colour: !o.Colour }))}>
        {COLOR_OPTIONS.map(opt => (
          <FilterItem
            key={opt}
            label={opt}
            checked={activeFilters.Colour.includes(opt)}
            onToggle={() => toggle('Colour', opt)}
          />
        ))}
      </FilterSection>

      {/* STONE COLOR */}
      <FilterSection title="Stone Color" open={open.StoneColour} onToggle={() => setOpen(o => ({ ...o, StoneColour: !o.StoneColour }))}>
        {STONE_COLOR_OPT.map(opt => (
          <FilterItem
            key={opt}
            label={opt}
            checked={activeFilters.StoneColour.includes(opt)}
            onToggle={() => toggle('StoneColour', opt)}
          />
        ))}
      </FilterSection>

      {/* STONE */}
      <FilterSection title="Stone" open={open.Stone} onToggle={() => setOpen(o => ({ ...o, Stone: !o.Stone }))}>
        {STONE_OPTIONS.map(opt => (
          <FilterItem
            key={opt}
            label={opt}
            checked={activeFilters.Stone.includes(opt)}
            onToggle={() => toggle('Stone', opt)}
          />
        ))}
      </FilterSection>
    </aside>
  );
}
