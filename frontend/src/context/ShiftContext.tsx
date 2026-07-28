import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export type TxnCategory =
  | 'issueSvCash'
  | 'issueSvNonCash'
  | 'topUpSvCash'
  | 'topUpSvNonCash'
  | 'cardReplacementCash'
  | 'cardReplacementNonCash'
  | 'cardAdjustment';

export interface TxnItem {
  count: number;
  amount: number;
}

export interface ShiftTxnData {
  issueSvCash: TxnItem;
  topUpSvCash: TxnItem;
  cardReplacementCash: TxnItem;
  cardAdjustment: TxnItem;
  issueSvNonCash: TxnItem;
  topUpSvNonCash: TxnItem;
  cardReplacementNonCash: TxnItem;
}

export interface ShiftRecordItem {
  shiftId: number;
  operatorId: string;
  operatorName: string;
  shiftStart: string;
  shiftEnd: string;
  txns: ShiftTxnData;
}

interface ShiftContextType {
  currentShift: ShiftRecordItem;
  shiftHistory: ShiftRecordItem[];
  recordTransaction: (category: TxnCategory, amount: number) => void;
}

const ShiftContext = createContext<ShiftContextType | undefined>(undefined);

const LOCAL_STORAGE_ACTIVE_SHIFT = 'cmrl_active_shift_v1';
const LOCAL_STORAGE_SHIFT_HISTORY = 'cmrl_shift_history_v1';

const initialTxns: ShiftTxnData = {
  issueSvCash: { count: 0, amount: 0 },
  topUpSvCash: { count: 0, amount: 0 },
  cardReplacementCash: { count: 0, amount: 0 },
  cardAdjustment: { count: 0, amount: 0 },
  issueSvNonCash: { count: 0, amount: 0 },
  topUpSvNonCash: { count: 0, amount: 0 },
  cardReplacementNonCash: { count: 0, amount: 0 },
};

export const ShiftProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { operator } = useAuth();

  const activeOpId = operator?.employeeId || 'EMP003';
  const activeOpName = operator?.fullName || 'Priya Rajan';
  const activeShiftId = 59; // Authentic shift ID matching top bar header!

  const [currentShift, setCurrentShift] = useState<ShiftRecordItem>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_ACTIVE_SHIFT);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    const now = new Date();
    const formattedDate = `${now.getDate().toString().padStart(2, '0')}.${(now.getMonth() + 1).toString().padStart(2, '0')}.${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    return {
      shiftId: activeShiftId,
      operatorId: activeOpId,
      operatorName: activeOpName,
      shiftStart: formattedDate,
      shiftEnd: 'Active',
      txns: { ...initialTxns },
    };
  });

  const [shiftHistory, setShiftHistory] = useState<ShiftRecordItem[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_SHIFT_HISTORY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_ACTIVE_SHIFT, JSON.stringify(currentShift));
  }, [currentShift]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_SHIFT_HISTORY, JSON.stringify(shiftHistory));
  }, [shiftHistory]);

  const recordTransaction = (category: TxnCategory, amount: number) => {
    setCurrentShift((prev) => {
      const prevItem = prev.txns[category] || { count: 0, amount: 0 };
      const updatedItem = {
        count: prevItem.count + 1,
        amount: prevItem.amount + amount,
      };
      return {
        ...prev,
        txns: {
          ...prev.txns,
          [category]: updatedItem,
        },
      };
    });
  };

  return (
    <ShiftContext.Provider
      value={{
        currentShift,
        shiftHistory,
        recordTransaction,
      }}
    >
      {children}
    </ShiftContext.Provider>
  );
};

export const useShift = (): ShiftContextType => {
  const context = useContext(ShiftContext);
  if (!context) {
    throw new Error('useShift must be used within a ShiftProvider');
  }
  return context;
};
