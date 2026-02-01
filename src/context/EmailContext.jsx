import React, { createContext, useState, useEffect } from 'react';

export const EmailContext = createContext();

export const EmailProvider = ({ children }) => {
  const [emails, setEmails] = useState([]);

  // Load emails from localStorage on mount
  useEffect(() => {
    try {
      const savedEmails = localStorage.getItem('emails');
      if (savedEmails) {
        const parsed = JSON.parse(savedEmails);
        setEmails(Array.isArray(parsed) ? parsed : []);
      } else {
        // Initialize with sample emails
        const sampleEmails = [
          {
            id: 1,
            from: 'hr@company.com',
            subject: 'Leave Request Approved',
            body: 'Your leave request for January 15-20 has been approved.',
            time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            read: false,
            type: 'success'
          },
          {
            id: 2,
            from: 'manager@company.com',
            subject: 'Project Update Required',
            body: 'Please provide an update on the current project status.',
            time: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
            read: false,
            type: 'warning'
          },
          {
            id: 3,
            from: 'payroll@company.com',
            subject: 'Salary Slip Ready',
            body: 'Your January salary slip is ready for download.',
            time: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            read: true,
            type: 'info'
          },
          {
            id: 4,
            from: 'admin@company.com',
            subject: 'System Maintenance Notice',
            body: 'System maintenance scheduled for February 2, 2026.',
            time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            read: true,
            type: 'info'
          }
        ];
        setEmails(sampleEmails);
        localStorage.setItem('emails', JSON.stringify(sampleEmails));
      }
    } catch (error) {
      console.error('Error loading emails:', error);
      setEmails([]);
    }
  }, []);

  // Listen for global email events
  useEffect(() => {
    const handleAddEmail = (event) => {
      const email = {
        id: Date.now(),
        from: event.detail.from || 'system@company.com',
        subject: event.detail.subject,
        body: event.detail.body,
        time: new Date().toISOString(),
        read: false,
        type: event.detail.type || 'info'
      };
      setEmails((prev) => {
        const updated = [email, ...prev];
        localStorage.setItem('emails', JSON.stringify(updated));
        return updated;
      });
    };

    window.addEventListener('app:addEmail', handleAddEmail);
    return () => window.removeEventListener('app:addEmail', handleAddEmail);
  }, []);

  const markRead = (id) => {
    setEmails((prev) => {
      const updated = prev.map((e) => (e.id === id ? { ...e, read: true } : e));
      localStorage.setItem('emails', JSON.stringify(updated));
      return updated;
    });
  };

  const removeEmail = (id) => {
    setEmails((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      localStorage.setItem('emails', JSON.stringify(updated));
      return updated;
    });
  };

  const markAllRead = () => {
    setEmails((prev) => {
      const updated = prev.map((e) => ({ ...e, read: true }));
      localStorage.setItem('emails', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <EmailContext.Provider value={{ emails, markRead, removeEmail, markAllRead }}>
      {children}
    </EmailContext.Provider>
  );
};
