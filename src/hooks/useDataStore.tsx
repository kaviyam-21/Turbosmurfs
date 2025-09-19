import React, { createContext, useContext, useMemo, useState, ReactNode } from 'react';

export type SubmissionStatus = 'Pending' | 'Approved' | 'Rejected';

export interface SubmissionItem {
  id: number;
  title: string;
  type?: string;
  description?: string;
  document?: string;
  dateSubmitted?: string;
  status: SubmissionStatus;
  studentName?: string;
  studentId?: string;
}

export interface EventItem {
  id: number;
  title: string;
  description: string;
  date: string; // ISO
  createdBy?: string;
}

interface DataStoreContextType {
  submissions: SubmissionItem[];
  events: EventItem[];
  loading: boolean;
  addSubmission: (item: Omit<SubmissionItem, 'id' | 'dateSubmitted'>) => SubmissionItem;
  updateSubmissionStatus: (id: number, status: SubmissionStatus) => void;
  addEvent: (item: Omit<EventItem, 'id'>) => EventItem;
}

const DataStoreContext = createContext<DataStoreContextType | undefined>(undefined);

export function DataStoreProvider({ children }: { children: ReactNode }) {
  // Initialize with some default data to ensure sync works
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([
    {
      id: 1,
      title: "Python Programming Certificate",
      type: "Certification",
      description: "Completed Python programming course with distinction",
      document: "python_cert.pdf",
      dateSubmitted: "2024-01-15T10:30:00Z",
      status: "Approved",
      studentName: "Alex Johnson",
      studentId: "STU001"
    },
    {
      id: 2,
      title: "Data Science Workshop",
      type: "Workshop",
      description: "Attended 3-day data science workshop",
      document: "data_science_workshop.pdf",
      dateSubmitted: "2024-01-20T14:15:00Z",
      status: "Pending",
      studentName: "Sarah Wilson",
      studentId: "STU002"
    }
  ]);
  const [events, setEvents] = useState<EventItem[]>([
    {
      id: 1,
      title: "Tech Innovation Summit 2024",
      description: "Annual technology innovation conference featuring industry leaders and emerging technologies",
      date: "2024-03-15",
      createdBy: "Faculty"
    },
    {
      id: 2,
      title: "Coding Bootcamp",
      description: "Intensive 6-week coding bootcamp for beginners",
      date: "2024-02-20",
      createdBy: "Faculty"
    }
  ]);

  const addSubmission = (item: Omit<SubmissionItem, 'id' | 'dateSubmitted'>): SubmissionItem => {
    const newItem: SubmissionItem = {
      ...item,
      id: Date.now(),
      dateSubmitted: new Date().toISOString(),
    };
    setSubmissions(prev => [newItem, ...prev]);
    return newItem;
  };

  const updateSubmissionStatus = (id: number, status: SubmissionStatus) => {
    setSubmissions(prev => prev.map(s => (s.id === id ? { ...s, status } : s)));
  };

  const addEvent = (item: Omit<EventItem, 'id'>): EventItem => {
    const newEvent: EventItem = { ...item, id: Date.now() };
    setEvents(prev => [newEvent, ...prev]);
    return newEvent;
  };

  const value = useMemo(() => ({ submissions, events, loading: false, addSubmission, updateSubmissionStatus, addEvent }), [submissions, events]);

  return (
    <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>
  );
}

export function useDataStore(): DataStoreContextType {
  const ctx = useContext(DataStoreContext);
  if (!ctx) throw new Error('useDataStore must be used within a DataStoreProvider');
  return ctx;
}
