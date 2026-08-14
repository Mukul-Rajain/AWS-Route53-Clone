"use client";

import React, { useState } from 'react';
import Modal from '@cloudscape-design/components/modal';
import Box from '@cloudscape-design/components/box';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';
import Input from '@cloudscape-design/components/input';
import Alert from '@cloudscape-design/components/alert';

interface DeleteConfirmModalProps {
  visible: boolean;
  onDismiss: () => void;
  onConfirm: () => void;
  title: string;
  itemCount: number;
}

export default function DeleteConfirmModal({
  visible,
  onDismiss,
  onConfirm,
  title,
  itemCount
}: DeleteConfirmModalProps) {
  const [confirmText, setConfirmText] = useState('');

  const handleConfirm = () => {
    onConfirm();
    setConfirmText('');
  };

  const handleDismiss = () => {
    onDismiss();
    setConfirmText('');
  };

  return (
    <Modal
      onDismiss={handleDismiss}
      visible={visible}
      closeAriaLabel="Close modal"
      header={title}
      footer={
        <Box float="right">
          <SpaceBetween direction="horizontal" size="xs">
            <Button variant="link" onClick={handleDismiss}>Cancel</Button>
            <Button variant="primary" disabled={confirmText !== 'confirm'} onClick={handleConfirm}>Delete</Button>
          </SpaceBetween>
        </Box>
      }
    >
      <SpaceBetween direction="vertical" size="l">
        <Alert type="warning" header="Delete confirmation">
          Are you sure you want to delete {itemCount} item(s)? This action cannot be undone.
        </Alert>
        <Box>
          To confirm deletion, type <i>confirm</i> in the text input field.
          <Input
            value={confirmText}
            onChange={({ detail }) => setConfirmText(detail.value)}
            placeholder="confirm"
          />
        </Box>
      </SpaceBetween>
    </Modal>
  );
}
