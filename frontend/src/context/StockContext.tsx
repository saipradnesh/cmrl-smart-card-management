import React, { createContext, useContext, useState, useEffect } from 'react';

interface StockContextType {
  totalStock: number;
  availableCards: number;
  issueCard: () => void;
  updateStock: (addedAmount: number) => void;
  emptyStock: () => void;
  setTotalStock: (total: number) => void;
}

const StockContext = createContext<StockContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_AVAILABLE = 'cmrl_available_cards';
const LOCAL_STORAGE_KEY_TOTAL = 'cmrl_total_cards';

export const StockProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [totalStock, setTotalStockState] = useState<number>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_TOTAL);
    return saved !== null ? parseInt(saved, 10) : 800;
  });

  const [availableCards, setAvailableCards] = useState<number>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_AVAILABLE);
    return saved !== null ? parseInt(saved, 10) : 600;
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_TOTAL, totalStock.toString());
  }, [totalStock]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_AVAILABLE, availableCards.toString());
  }, [availableCards]);

  const issueCard = () => {
    setAvailableCards((prev) => Math.max(0, prev - 1));
  };

  const updateStock = (addedAmount: number) => {
    if (addedAmount > 0) {
      setAvailableCards((prev) => Math.min(totalStock, prev + addedAmount));
    }
  };

  const emptyStock = () => {
    setAvailableCards(0);
  };

  const setTotalStock = (total: number) => {
    setTotalStockState(total);
  };

  return (
    <StockContext.Provider
      value={{
        totalStock,
        availableCards,
        issueCard,
        updateStock,
        emptyStock,
        setTotalStock,
      }}
    >
      {children}
    </StockContext.Provider>
  );
};

export const useStock = (): StockContextType => {
  const context = useContext(StockContext);
  if (!context) {
    throw new Error('useStock must be used within a StockProvider');
  }
  return context;
};
