"use client";

import React, { useState, useEffect } from 'react';
import Modal from '@cloudscape-design/components/modal';
import Box from '@cloudscape-design/components/box';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';
import Textarea from '@cloudscape-design/components/textarea';
import FormField from '@cloudscape-design/components/form-field';
import Input from '@cloudscape-design/components/input';
import { DnsRecord } from '@/lib/types';
import { api } from '@/lib/api';
import { useNotification } from './Notification';

interface EditRecordModalProps {
  visible: boolean;
  record: DnsRecord;
  zoneId: string;
  onDismiss: () => void;
  onSave: () => void;
}

export default function EditRecordModal({
  visible,
  record,
  zoneId,
  onDismiss,
  onSave
}: EditRecordModalProps) {
  const [value, setValue] = useState(record.value);
  const [ttl, setTtl] = useState(record.ttl.toString());
  const [submitting, setSubmitting] = useState(false);
  const { addNotification } = useNotification();

  useEffect(() => {
    if (visible) {
      setValue(record.value);
      setTtl(record.ttl.toString());
    }
  }, [visible, record]);

  const handleSave = async () => {
    setSubmitting(true);
    try {
      await api.updateDnsRecord(zoneId, record.id, {
        value,
        ttl: parseInt(ttl, 10)
      });
      addNotification({ type: 'success', content: 'Record updated successfully.' });
      onSave();
      onDismiss();
    } catch (error) {
      addNotification({ type: 'error', content: 'Failed to update record.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      onDismiss={onDismiss}
      visible={visible}
      closeAriaLabel="Close modal"
      header={`Edit record ${record.name}`}
      footer={
        <Box float="right">
          <SpaceBetween direction="horizontal" size="xs">
            <Button variant="link" onClick={onDismiss}>Cancel</Button>
            <Button variant="primary" loading={submitting} onClick={handleSave}>Save changes</Button>
          </SpaceBetween>
        </Box>
      }
    >
      <SpaceBetween direction="vertical" size="l">
        <FormField label="Value">
          <Textarea
            value={value}
            onChange={({ detail }) => setValue(detail.value)}
            rows={4}
          />
        </FormField>
        <FormField label="TTL (seconds)">
          <Input
            type="number"
            value={ttl}
            onChange={({ detail }) => setTtl(detail.value)}
          />
        </FormField>
      </SpaceBetween>
    </Modal>
  );
}
