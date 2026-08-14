"use client";

import React, { useState, useEffect } from 'react';
import Modal from '@cloudscape-design/components/modal';
import Box from '@cloudscape-design/components/box';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';
import Textarea from '@cloudscape-design/components/textarea';
import FormField from '@cloudscape-design/components/form-field';
import { HostedZone } from '@/lib/types';
import { api } from '@/lib/api';
import { useNotification } from './Notification';

function extractZoneShortId(fullId: string): string {
  return fullId.replace('/hostedzone/', '');
}

interface EditHostedZoneModalProps {
  visible: boolean;
  zone: HostedZone;
  onDismiss: () => void;
  onSave: () => void;
}

export default function EditHostedZoneModal({
  visible,
  zone,
  onDismiss,
  onSave
}: EditHostedZoneModalProps) {
  const [comment, setComment] = useState(zone.comment || '');
  const [submitting, setSubmitting] = useState(false);
  const { addNotification } = useNotification();

  useEffect(() => {
    if (visible) {
      setComment(zone.comment || '');
    }
  }, [visible, zone]);

  const handleSave = async () => {
    setSubmitting(true);
    try {
      const shortId = extractZoneShortId(zone.id);
      await api.updateHostedZone(shortId, { comment });
      addNotification({ type: 'success', content: 'Hosted zone updated successfully.' });
      onSave();
      onDismiss();
    } catch (error) {
      addNotification({ type: 'error', content: 'Failed to update hosted zone.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      onDismiss={onDismiss}
      visible={visible}
      closeAriaLabel="Close modal"
      header={`Edit ${zone.name}`}
      footer={
        <Box float="right">
          <SpaceBetween direction="horizontal" size="xs">
            <Button variant="link" onClick={onDismiss}>Cancel</Button>
            <Button variant="primary" loading={submitting} onClick={handleSave}>Save changes</Button>
          </SpaceBetween>
        </Box>
      }
    >
      <FormField label="Comment">
        <Textarea
          value={comment}
          onChange={({ detail }) => setComment(detail.value)}
          placeholder="Optional comment about this hosted zone"
        />
      </FormField>
    </Modal>
  );
}
