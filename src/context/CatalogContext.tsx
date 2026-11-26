import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  fetchProducts,
  fetchRepairServices,
  fetchSubscriptionPlans,
} from '../services/marketplaceService';
import {
  STARTER_PRODUCTS,
  STARTER_REPAIR_SERVICES,
  STARTER_SUBSCRIPTION_PLANS,
} from '../data/catalogSeed';
import type { Product, RepairService, SubscriptionPlan } from '../types/marketplace';

interface CatalogContextValue {
  products: Product[];
  repairServices: RepairService[];
  plans: SubscriptionPlan[];
  loading: boolean;
  isLiveFirestore: boolean;
  refreshCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(STARTER_PRODUCTS);
  const [repairServices, setRepairServices] = useState<RepairService[]>(STARTER_REPAIR_SERVICES);
  const [plans, setPlans] = useState<SubscriptionPlan[]>(STARTER_SUBSCRIPTION_PLANS);
  const [loading, setLoading] = useState(true);
  const [isLiveFirestore, setIsLiveFirestore] = useState(false);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const [liveProducts, liveRepairs, livePlans] = await Promise.all([
        fetchProducts(),
        fetchRepairServices(),
        fetchSubscriptionPlans(),
      ]);
      if (liveProducts.length > 0) {
        setProducts(liveProducts);
        setIsLiveFirestore(true);
      } else {
        setProducts(STARTER_PRODUCTS);
        setIsLiveFirestore(false);
      }
      if (liveRepairs.length > 0) setRepairServices(liveRepairs);
      if (livePlans.length > 0) setPlans(livePlans);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  return (
    <CatalogContext.Provider
      value={{
        products,
        repairServices,
        plans,
        loading,
        isLiveFirestore,
        refreshCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
