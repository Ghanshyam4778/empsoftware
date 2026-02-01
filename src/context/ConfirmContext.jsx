import React, { createContext, useState, useCallback, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";

export const ConfirmContext = createContext({
  showConfirm: async (options) => false,
});

export const ConfirmProvider = ({ children }) => {
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState({ title: "Confirm", message: "Are you sure?" });
  const [resolver, setResolver] = useState(null);

  const showConfirm = useCallback((opts = {}) => {
    const conf = {
      title: opts.title || "Confirm",
      message: opts.message || "Are you sure you want to continue?",
      confirmText: opts.confirmText || "Yes",
      cancelText: opts.cancelText || "Cancel",
    };
    setOptions(conf);
    setVisible(true);

    return new Promise((resolve) => {
      setResolver(() => resolve);
    });
  }, []);

  // Delegate click listener: any element with `data-confirm` attribute
  // will trigger the confirm dialog before its action. To force the
  // action after confirmation, the element is re-clicked once using
  // a transient dataset flag `data-confirm-allowed` to avoid loops.
  useEffect(() => {
    const handler = async (e) => {
      const el = e.target.closest && e.target.closest('[data-confirm]');
      if (!el) return;

      // If already allowed, remove flag and let it proceed
      if (el.dataset.confirmAllowed === 'true') {
        delete el.dataset.confirmAllowed;
        return;
      }

      e.preventDefault();
      e.stopImmediatePropagation();

      const message = el.dataset.confirm || 'Are you sure?';
      const title = el.dataset.confirmTitle || 'Confirm';
      const confirmText = el.dataset.confirmText || 'Yes';
      const cancelText = el.dataset.confirmCancel || 'Cancel';

      const ok = await showConfirm({ title, message, confirmText, cancelText });
      if (ok) {
        // mark allowed and re-dispatch click
        el.dataset.confirmAllowed = 'true';
        // Use setTimeout to let the current event fully unwind
        setTimeout(() => el.click(), 0);
      }
    };

    document.addEventListener('click', handler, true); // capture phase
    return () => document.removeEventListener('click', handler, true);
  }, [showConfirm]);

  const handleClose = (value) => {
    setVisible(false);
    if (resolver) resolver(value);
    setResolver(null);
  };

  return (
    <ConfirmContext.Provider value={{ showConfirm }}>
      {children}

      <Modal show={visible} onHide={() => handleClose(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{options.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>{options.message}</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => handleClose(false)}>{options.cancelText || 'Cancel'}</Button>
          <Button variant="primary" onClick={() => handleClose(true)}>{options.confirmText || 'Yes'}</Button>
        </Modal.Footer>
      </Modal>
    </ConfirmContext.Provider>
  );
};
