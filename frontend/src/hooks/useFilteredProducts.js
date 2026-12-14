import { useMemo } from 'react';
import { sortJewelleryTypes } from '../utils/filterConstants';

export function useFilteredProducts(products, activeFilters, activeSort, categories) {
  const categoryOptions = useMemo(
    () => categories.filter(c => c.showInSection !== 'type').map(c => c.name),
    [categories]
  );

  // Exclude 'Accessories' from typeOptions — it lives in its own standalone filter section
  const typeOptions = useMemo(() => {
    const opts = categories
      .filter(c => c.showInSection === 'type' && c.name?.toLowerCase() !== 'accessories')
      .map(c => c.name);
    return sortJewelleryTypes(opts);
  }, [categories]);

  const filtered = useMemo(() => {
    const isSalePage = Boolean(activeFilters?.sale);

    // If it's the sales page ("Jewellery to Own"):
    // Show only jewels that have isSale: true. Do not categorise or apply other filters.
    if (isSalePage) {
      return products.filter(p => Boolean(p.isSale || p.sale || p.sales));
    }

    // Rental / Regular shop page:
    // Exclude items that are for sale only
    const hasAccessoriesTypeFilter = activeFilters.Type?.some(t => t?.toLowerCase() === 'accessories');
    const hasAccessorySubtypeFilter = activeFilters.AccessoryType?.length > 0;
    const showAccessories = hasAccessoriesTypeFilter || hasAccessorySubtypeFilter;
    const hasBangleSubtypeFilter = activeFilters.BangleSubtype?.length > 0;
    const hasBanglesFilter = hasBangleSubtypeFilter ||
      activeFilters.Type?.some(t => t?.toLowerCase() === 'bangles') ||
      activeFilters.Category?.some(c => c?.toLowerCase() === 'bangles');

    return products.filter(p => {
      if (p.isSale || p.sale || p.sales) return false;

      const ptypes = Array.isArray(p.type) ? p.type : [p.type];
      const pcats = Array.isArray(p.category) ? p.category : [p.category];
      const isAccessoryProduct = Boolean(
        p.accessoryType ||
        ptypes.some(t => t?.toLowerCase() === 'accessories') ||
        pcats.some(c => c?.toLowerCase() === 'accessories')
      );
      const isBangleProduct = ptypes.some(t => t?.toLowerCase() === 'bangles') ||
        pcats.some(c => c?.toLowerCase() === 'bangles');

      // If no accessory-related filter is active (such as "All Jewels"), exclude accessories
      if (!showAccessories && isAccessoryProduct) {
        return false;
      }

      // If no bangles filter is active, exclude bangles from default/All Jewels
      if (!hasBanglesFilter && isBangleProduct) {
        return false;
      }

      // If AccessoryType filter is active, only show accessories matching the subtype
      if (hasAccessorySubtypeFilter) {
        const matchesAccessory = activeFilters.AccessoryType.some(acc => {
          const normAcc = acc.toLowerCase();
          if (isAccessoryProduct && p.accessoryType?.toLowerCase() === normAcc) return true;
          if ((normAcc === 'vanki' || normAcc === 'bugadi') && p.name?.toLowerCase().includes(normAcc)) return true;
          return false;
        });
        if (!matchesAccessory) return false;
        return true;
      }

      // If BangleSubtype filter is active (e.g. 'Gold', 'AD'), match bangles with that subtype
      if (hasBangleSubtypeFilter) {
        if (!isBangleProduct) return false;
        const pSubtype = (p.bangleSubtype || '').toLowerCase();
        const pCats = pcats.map(c => (c || '').toLowerCase());
        const pName = (p.name || '').toLowerCase();
        const pDesc = (p.description || '').toLowerCase();
        const pCol = (p.colour || '').toLowerCase();
        const pStone = Array.isArray(p.stoneName) ? p.stoneName.map(s => (s || '').toLowerCase()) : [(p.stoneName || '').toLowerCase()];

        const matchesSubtype = activeFilters.BangleSubtype.some(sub => {
          const s = sub.toLowerCase();
          if (s === 'gold') {
            return (
              pSubtype === 'gold' ||
              pCats.some(c => c.includes('gold') || c.includes('antique') || c.includes('temple')) ||
              pCol.includes('gold') ||
              pName.includes('gold') ||
              pDesc.includes('gold')
            );
          }
          if (s === 'ad') {
            return (
              pSubtype === 'ad' ||
              pCats.some(c => c.includes('ad') || c.includes('american diamond') || c.includes('diamond')) ||
              pStone.some(st => st.includes('ad') || st.includes('diamond')) ||
              pName.includes('ad ') || pName.includes('ad-') || pName.includes(' ad') || pName.includes('american diamond') ||
              pDesc.includes('ad') || pDesc.includes('american diamond')
            );
          }
          return pSubtype === s;
        });

        if (!matchesSubtype) return false;
        return true;
      }

      const cats = Array.isArray(p.category) ? p.category : [p.category];
      if (activeFilters.Category.length > 0 &&
        !activeFilters.Category.some(c => cats.some(pc => pc?.toLowerCase() === c.toLowerCase()))) return false;

      const types = Array.isArray(p.type) ? p.type : [p.type];
      if (activeFilters.Type?.length > 0 &&
        !activeFilters.Type.some(t => types.some(pt => {
          const normT = t.toLowerCase();
          const normPt = pt?.toLowerCase() || '';
          if (normT.includes('semi bridal') && normPt.includes('semi bridal')) return true;
          return normPt === normT;
        }))) return false;

      const occs = Array.isArray(p.occasion) ? p.occasion : [p.occasion];
      if (activeFilters.Occasion?.length > 0 &&
        !activeFilters.Occasion.some(o => occs.some(po => po?.toLowerCase() === o.toLowerCase()))) return false;

      const cols = Array.isArray(p.colour) ? p.colour : [p.colour];
      if (activeFilters.Colour.length > 0 &&
        !activeFilters.Colour.some(c => cols.some(pc => pc?.toLowerCase() === c.toLowerCase()))) return false;

      if (activeFilters.Price.length > 0) {
        const pr = p.rentalPrice || p.price || 0;
        const match = activeFilters.Price.some(r => {
          if (r === 'Under ₹1000') return pr < 1000;
          if (r === '₹1000 - ₹2000') return pr >= 1000 && pr <= 2000;
          if (r === '₹2000 - ₹3000') return pr >= 2000 && pr <= 3000;
          if (r === 'Above ₹3000') return pr > 3000;
          return true;
        });
        if (!match) return false;
      }

      const stones = Array.isArray(p.stoneName) ? p.stoneName : [p.stoneName];
      if (activeFilters.Stone.length > 0 &&
        !activeFilters.Stone.some(s => stones.some(ps => ps?.toLowerCase() === s.toLowerCase()))) return false;

      const sc = Array.isArray(p.stoneColour) ? p.stoneColour : [p.stoneColour];
      if (activeFilters.StoneColour.length > 0 &&
        !activeFilters.StoneColour.some(c => sc.some(ps => ps?.toLowerCase() === c.toLowerCase()))) return false;

      return true;
    });
  }, [products, activeFilters]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    const getPrice = p => (p.isSale ? (p.discountedRate != null ? p.discountedRate : (p.salesAmount || p.salesPrice || 0)) : (p.rentalPrice || p.price || 0));
    if (activeSort === 'newest') return arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (activeSort === 'price_asc' || activeSort === 'price_low_high') return arr.sort((a, b) => getPrice(a) - getPrice(b));
    if (activeSort === 'price_desc' || activeSort === 'price_high_low') return arr.sort((a, b) => getPrice(b) - getPrice(a));
    if (activeSort === 'popularity') return arr.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    return arr;
  }, [filtered, activeSort]);

  return { categoryOptions, typeOptions, sorted };
}
